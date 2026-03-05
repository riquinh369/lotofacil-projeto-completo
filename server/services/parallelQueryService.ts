import { DistributedCacheService } from './distributedCacheService';

export interface QueryTask<T> {
  id: string;
  query: () => Promise<T>;
  priority?: number;
  timeout?: number;
  retries?: number;
}

export interface QueryResult<T> {
  id: string;
  data: T | null;
  error: string | null;
  duration: number;
  cached: boolean;
}

export interface ParallelExecutionStats {
  totalTasks: number;
  successfulTasks: number;
  failedTasks: number;
  cachedTasks: number;
  totalDuration: number;
  avgDuration: number;
  parallelismFactor: number;
}

/**
 * Serviço de Paralelização de Queries
 * Executa múltiplas queries em paralelo para otimizar velocidade
 */
export class ParallelQueryService {
  private static readonly DEFAULT_CONCURRENCY = 10;
  private static readonly DEFAULT_TIMEOUT = 30000; // 30s
  private static readonly DEFAULT_RETRIES = 3;
  private static stats = {
    totalTasks: 0,
    successfulTasks: 0,
    failedTasks: 0,
    cachedTasks: 0,
    totalDuration: 0,
  };

  /**
   * Executar múltiplas queries em paralelo
   */
  static async executeParallel<T>(
    tasks: QueryTask<T>[],
    concurrency: number = this.DEFAULT_CONCURRENCY
  ): Promise<QueryResult<T>[]> {
    const startTime = Date.now();
    const results: QueryResult<T>[] = [];
    const queue = [...tasks];
    const executing: Promise<void>[] = [];

    // Ordenar por prioridade
    queue.sort((a, b) => (b.priority || 0) - (a.priority || 0));

    while (queue.length > 0 || executing.length > 0) {
      // Manter concorrência
      while (executing.length < concurrency && queue.length > 0) {
        const task = queue.shift()!;
        const promise = this.executeTask(task)
          .then((result) => {
            results.push(result);
            this.updateStats(result);
          })
          .catch((error) => {
            results.push({
              id: task.id,
              data: null,
              error: error.message,
              duration: 0,
              cached: false,
            });
            this.stats.failedTasks++;
          });

        executing.push(promise);
      }

      // Aguardar primeira conclusão
      if (executing.length > 0) {
        await Promise.race(executing);
        executing.splice(
          executing.findIndex((p) => p),
          1
        );
      }
    }

    const totalDuration = Date.now() - startTime;
    this.stats.totalDuration += totalDuration;

    return results;
  }

  /**
   * Executar tarefa individual com retry
   */
  private static async executeTask<T>(task: QueryTask<T>): Promise<QueryResult<T>> {
    const startTime = Date.now();
    const cacheKey = `query:${task.id}`;
    const timeout = task.timeout || this.DEFAULT_TIMEOUT;
    const retries = task.retries || this.DEFAULT_RETRIES;

    // Tentar obter do cache
    const cached = await DistributedCacheService.get<T>(cacheKey);
    if (cached !== null) {
      this.stats.cachedTasks++;
      return {
        id: task.id,
        data: cached,
        error: null,
        duration: Date.now() - startTime,
        cached: true,
      };
    }

    // Executar com retry
    let lastError: Error | null = null;
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const data = await Promise.race([
          task.query(),
          new Promise<T>((_, reject) =>
            setTimeout(() => reject(new Error('Query timeout')), timeout)
          ),
        ]);

        // Armazenar no cache
        await DistributedCacheService.set(cacheKey, data, 300); // 5 minutos

        this.stats.successfulTasks++;
        return {
          id: task.id,
          data,
          error: null,
          duration: Date.now() - startTime,
          cached: false,
        };
      } catch (error) {
        lastError = error as Error;
        if (attempt < retries - 1) {
          // Aguardar antes de retry (exponential backoff)
          await new Promise((resolve) => setTimeout(resolve, Math.pow(2, attempt) * 100));
        }
      }
    }

    this.stats.failedTasks++;
    return {
      id: task.id,
      data: null,
      error: lastError?.message || 'Unknown error',
      duration: Date.now() - startTime,
      cached: false,
    };
  }

  /**
   * Executar queries com dependências
   */
  static async executeWithDependencies<T>(
    tasks: Map<string, QueryTask<T>>,
    dependencies: Map<string, string[]>
  ): Promise<Map<string, QueryResult<T>>> {
    const results = new Map<string, QueryResult<T>>();
    const completed = new Set<string>();
    const executing = new Map<string, Promise<void>>();

    while (completed.size < tasks.size) {
      // Encontrar tasks prontas (sem dependências não completadas)
      const ready: string[] = [];
      const depsArray = Array.from(dependencies.entries());
      for (const [id, deps] of depsArray) {
        if (!completed.has(id) && !executing.has(id)) {
          if ((deps as string[]).every((dep: string) => completed.has(dep))) {
            ready.push(id);
          }
        }
      }

      if (ready.length === 0) {
        // Aguardar alguma task completar
        if (executing.size > 0) {
          await Promise.race(executing.values());
        }
        continue;
      }

      // Executar tasks prontas em paralelo
      for (const id of ready) {
        const task = tasks.get(id)!;
        const promise = this.executeTask(task)
          .then((result) => {
            results.set(id, result);
            completed.add(id);
            executing.delete(id);
            this.updateStats(result);
          })
          .catch((error) => {
            results.set(id, {
              id,
              data: null,
              error: error.message,
              duration: 0,
              cached: false,
            });
            completed.add(id);
            executing.delete(id);
            this.stats.failedTasks++;
          });

        executing.set(id, promise);
      }
    }

    return results;
  }

  /**
   * Executar batch de queries
   */
  static async executeBatch<T>(
    queries: Array<() => Promise<T>>,
    batchSize: number = 5
  ): Promise<T[]> {
    const results: T[] = [];

    for (let i = 0; i < queries.length; i += batchSize) {
      const batch = queries.slice(i, i + batchSize);
      const batchResults = await Promise.all(batch.map((q) => q()));
      results.push(...batchResults);
    }

    return results;
  }

  /**
   * Executar queries com timeout global
   */
  static async executeWithGlobalTimeout<T>(
    tasks: QueryTask<T>[],
    globalTimeout: number = 60000
  ): Promise<QueryResult<T>[]> {
    return Promise.race([
      this.executeParallel(tasks),
      new Promise<QueryResult<T>[]>((_, reject) =>
        setTimeout(() => reject(new Error('Global timeout exceeded')), globalTimeout)
      ),
    ]);
  }

  /**
   * Executar queries com circuit breaker
   */
  static async executeWithCircuitBreaker<T>(
    tasks: QueryTask<T>[],
    failureThreshold: number = 0.5
  ): Promise<QueryResult<T>[]> {
    const results = await this.executeParallel(tasks);

    const failureRate = this.stats.failedTasks / (this.stats.totalTasks || 1);
    if (failureRate > failureThreshold) {
      console.warn('[ParallelQuery] Circuit breaker triggered:', {
        failureRate,
        threshold: failureThreshold,
      });
    }

    return results;
  }

  /**
   * Atualizar estatísticas
   */
  private static updateStats<T>(result: QueryResult<T>): void {
    this.stats.totalTasks++;
    if (result.cached) {
      this.stats.cachedTasks++;
    } else if (result.error) {
      this.stats.failedTasks++;
    } else {
      this.stats.successfulTasks++;
    }
  }

  /**
   * Obter estatísticas
   */
  static getStats(): ParallelExecutionStats {
    return {
      totalTasks: this.stats.totalTasks,
      successfulTasks: this.stats.successfulTasks,
      failedTasks: this.stats.failedTasks,
      cachedTasks: this.stats.cachedTasks,
      totalDuration: this.stats.totalDuration,
      avgDuration: this.stats.totalTasks > 0 ? this.stats.totalDuration / this.stats.totalTasks : 0,
      parallelismFactor: this.DEFAULT_CONCURRENCY,
    };
  }

  /**
   * Resetar estatísticas
   */
  static resetStats(): void {
    this.stats = {
      totalTasks: 0,
      successfulTasks: 0,
      failedTasks: 0,
      cachedTasks: 0,
      totalDuration: 0,
    };
  }

  /**
   * Executar queries com pool de workers
   */
  static async executeWithWorkerPool<T>(
    tasks: QueryTask<T>[],
    poolSize: number = 4
  ): Promise<QueryResult<T>[]> {
    // Implementação simplificada usando Promise.all com chunks
    const results: QueryResult<T>[] = [];
    const chunks = [];

    for (let i = 0; i < tasks.length; i += poolSize) {
      chunks.push(tasks.slice(i, i + poolSize));
    }

    for (const chunk of chunks) {
      const chunkResults = await Promise.all(chunk.map((task) => this.executeTask(task)));
      results.push(...chunkResults);
    }

    return results;
  }
}
