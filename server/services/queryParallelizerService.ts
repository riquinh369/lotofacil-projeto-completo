/**
 * Serviço de Paralelização de Queries
 * Agrupa e executa queries em paralelo
 */

export interface QueryTask {
  id: string;
  query: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timeout: number; // ms
  retryCount: number;
}

export interface QueryResult {
  taskId: string;
  success: boolean;
  data?: any;
  error?: string;
  executionTime: number;
}

/**
 * Serviço de Paralelização de Queries
 */
export class QueryParallelizerService {
  private static taskQueue: QueryTask[] = [];
  private static results: Map<string, QueryResult> = new Map();
  private static activeWorkers = 0;
  private static maxWorkers = 10; // 10 workers paralelos
  private static stats = {
    totalTasks: 0,
    completedTasks: 0,
    failedTasks: 0,
    avgExecutionTime: 0,
    parallelizationRate: 0,
  };

  /**
   * Adicionar query à fila
   */
  static addQuery(
    query: string,
    priority: 'low' | 'medium' | 'high' | 'critical' = 'medium',
    timeout: number = 5000
  ): string {
    const taskId = `query-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const task: QueryTask = {
      id: taskId,
      query,
      priority,
      timeout,
      retryCount: 0,
    };

    this.taskQueue.push(task);
    this.taskQueue.sort((a, b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    this.stats.totalTasks++;
    this.processQueue();

    return taskId;
  }

  /**
   * Adicionar múltiplas queries (agrupar para paralelizar)
   */
  static addBatch(queries: Array<{ query: string; priority?: string }>): string[] {
    return queries.map((q) =>
      this.addQuery(q.query, (q.priority as any) || 'medium')
    );
  }

  /**
   * Processar fila de queries
   */
  private static async processQueue(): Promise<void> {
    if (this.activeWorkers >= this.maxWorkers || this.taskQueue.length === 0) {
      return;
    }

    this.activeWorkers++;
    const task = this.taskQueue.shift();

    if (!task) {
      this.activeWorkers--;
      return;
    }

    try {
      const startTime = Date.now();
      const result = await this.executeQuery(task);
      const executionTime = Date.now() - startTime;

      this.results.set(task.id, {
        taskId: task.id,
        success: true,
        data: result,
        executionTime,
      });

      this.stats.completedTasks++;
      this.updateStats(executionTime);

      console.log(
        `[Query Parallelizer] Query completa: ${task.id} (${executionTime}ms)`
      );
    } catch (error) {
      this.stats.failedTasks++;

      if (task.retryCount < 2) {
        task.retryCount++;
        this.taskQueue.unshift(task); // Retry
        console.log(
          `[Query Parallelizer] Retry: ${task.id} (tentativa ${task.retryCount})`
        );
      } else {
        this.results.set(task.id, {
          taskId: task.id,
          success: false,
          error: String(error),
          executionTime: 0,
        });

        console.error(`[Query Parallelizer] Falha: ${task.id}`, error);
      }
    } finally {
      this.activeWorkers--;
      this.processQueue(); // Processar próxima
    }
  }

  /**
   * Executar query (simular processamento)
   */
  private static async executeQuery(task: QueryTask): Promise<any> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error(`Query timeout: ${task.query}`));
      }, task.timeout);

      // Simular processamento
      setTimeout(() => {
        clearTimeout(timeout);
        resolve({
          query: task.query,
          result: `Resultado de: ${task.query}`,
          timestamp: Date.now(),
        });
      }, Math.random() * 100); // 0-100ms
    });
  }

  /**
   * Obter resultado de query
   */
  static getResult(taskId: string): QueryResult | undefined {
    return this.results.get(taskId);
  }

  /**
   * Obter todos os resultados
   */
  static getAllResults(): QueryResult[] {
    return Array.from(this.results.values());
  }

  /**
   * Aguardar conclusão de queries
   */
  static async waitForCompletion(taskIds: string[], maxWait: number = 30000): Promise<QueryResult[]> {
    const startTime = Date.now();

    return new Promise((resolve) => {
      const checkInterval = setInterval(() => {
        const allCompleted = taskIds.every((id) => this.results.has(id));
        const elapsed = Date.now() - startTime;

        if (allCompleted || elapsed > maxWait) {
          clearInterval(checkInterval);
          resolve(taskIds.map((id) => this.results.get(id)!));
        }
      }, 100);
    });
  }

  /**
   * Atualizar estatísticas
   */
  private static updateStats(executionTime: number): void {
    this.stats.avgExecutionTime =
      (this.stats.avgExecutionTime * (this.stats.completedTasks - 1) + executionTime) /
      this.stats.completedTasks;

    this.stats.parallelizationRate =
      (this.stats.completedTasks / this.stats.totalTasks) * 100;
  }

  /**
   * Obter estatísticas
   */
  static getStats() {
    const successRate =
      this.stats.totalTasks > 0
        ? (this.stats.completedTasks / this.stats.totalTasks) * 100
        : 0;

    return {
      totalTasks: this.stats.totalTasks,
      completedTasks: this.stats.completedTasks,
      failedTasks: this.stats.failedTasks,
      pendingTasks: this.taskQueue.length,
      activeWorkers: this.activeWorkers,
      maxWorkers: this.maxWorkers,
      avgExecutionTime: Math.round(this.stats.avgExecutionTime),
      parallelizationRate: Math.round(this.stats.parallelizationRate),
      successRate: Math.round(successRate),
    };
  }

  /**
   * Resetar serviço
   */
  static reset(): void {
    this.taskQueue = [];
    this.results.clear();
    this.activeWorkers = 0;
    this.stats = {
      totalTasks: 0,
      completedTasks: 0,
      failedTasks: 0,
      avgExecutionTime: 0,
      parallelizationRate: 0,
    };
  }

  /**
   * Definir número máximo de workers
   */
  static setMaxWorkers(maxWorkers: number): void {
    this.maxWorkers = Math.max(1, Math.min(maxWorkers, 50)); // 1-50 workers
    console.log(`[Query Parallelizer] Max workers: ${this.maxWorkers}`);
  }
}
