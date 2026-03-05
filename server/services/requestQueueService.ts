import { Queue, Worker, QueueEvents } from 'bullmq';

export interface QueuedRequest {
  id: string;
  type: 'analysis' | 'generation' | 'optimization' | 'export';
  priority: number;
  payload: any;
  createdAt: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: any;
  error?: string;
}

export interface QueueStats {
  pending: number;
  active: number;
  completed: number;
  failed: number;
  avgWaitTime: number;
  avgProcessingTime: number;
  throughput: number;
}

/**
 * Serviço de Queue de Requisições
 * Gerencia fila de requisições para melhorar throughput
 */
export class RequestQueueService {
  private static queues = new Map<string, Queue>();
  private static workers = new Map<string, Worker>();
  private static stats = {
    pending: 0,
    active: 0,
    completed: 0,
    failed: 0,
    totalWaitTime: 0,
    totalProcessingTime: 0,
  };

  /**
   * Inicializar queue
   */
  static async initializeQueue(
    queueName: string,
    concurrency: number = 5
  ): Promise<void> {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

      // Criar queue
      const queue = new Queue(queueName, {
        connection: { url: redisUrl },
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: true,
          removeOnFail: false,
        },
      });

      this.queues.set(queueName, queue);

      // Criar worker
      const worker = new Worker(
        queueName,
        async (job) => {
          return await this.processJob(job);
        },
        {
          connection: { url: redisUrl },
          concurrency,
        }
      );

      // Event listeners
      worker.on('completed', (job: any) => {
        this.stats.completed++;
        console.log(`[Queue] Job ${job.id} completed`);
      });

      worker.on('failed', (job: any, err: any): void => {
        this.stats.failed++;
        console.error(`[Queue] Job ${job?.id} failed:`, err.message);
      });

      this.workers.set(queueName, worker);

      console.log(`[Queue] Initialized queue: ${queueName} with concurrency: ${concurrency}`);
    } catch (error) {
      console.error(`[Queue] Error initializing queue ${queueName}:`, error);
    }
  }

  /**
   * Adicionar requisição à fila
   */
  static async addRequest(
    queueName: string,
    request: Omit<QueuedRequest, 'id' | 'createdAt' | 'status'>
  ): Promise<string> {
    try {
      const queue = this.queues.get(queueName);
      if (!queue) {
        throw new Error(`Queue ${queueName} not initialized`);
      }

      const job = await queue.add(request.type, request.payload, {
        priority: request.priority,
        jobId: `${request.type}-${Date.now()}-${Math.random()}`,
      } as any);

      this.stats.pending++;
      console.log(`[Queue] Added job ${job.id} to ${queueName}`);

      return job.id || '';
    } catch (error) {
      console.error('[Queue] Error adding request:', error);
      throw error;
    }
  }

  /**
   * Adicionar múltiplas requisições
   */
  static async addBulkRequests(
    queueName: string,
    requests: Array<Omit<QueuedRequest, 'id' | 'createdAt' | 'status'>>
  ): Promise<string[]> {
    try {
      const queue = this.queues.get(queueName);
      if (!queue) {
        throw new Error(`Queue ${queueName} not initialized`);
      }

      const jobIds: string[] = [];
      for (const request of requests) {
        const job = await queue.add(request.type, request.payload, {
          priority: request.priority,
          jobId: `${request.type}-${Date.now()}-${Math.random()}`,
        } as any);
         jobIds.push(job.id || '');
        this.stats.pending++;
      }

      console.log(`[Queue] Added ${jobIds.length} jobs to ${queueName}`);
      return jobIds;
    } catch (error) {
      console.error('[Queue] Error adding bulk requests:', error);
      throw error;
    }
  }

  /**
   * Obter status da requisição
   */
  static async getRequestStatus(queueName: string, jobId: string): Promise<QueuedRequest | null> {
    try {
      const queue = this.queues.get(queueName);
      if (!queue) return null;

      const job = await queue.getJob(jobId);
      if (!job) return null;

      let status: 'pending' | 'processing' | 'completed' | 'failed' = 'processing';
      if ((job as any).isCompleted?.()) status = 'completed';
      else if ((job as any).isFailed?.()) status = 'failed';

      return {
        id: job.id || '',
        type: job.name as any,
        priority: (job.opts?.priority as number) || 0,
        payload: job.data,
        createdAt: job.timestamp || 0,
        status,
        result: (job as any).returnvalue,
        error: (job as any).failedReason,
      };
    } catch (error) {
      console.error('[Queue] Error getting request status:', error);
      return null;
    }
  }

  /**
   * Processar job
   */
  private static async processJob(job: any): Promise<any> {
    const startTime = Date.now();
    this.stats.active++;

    try {
      console.log(`[Queue] Processing job ${job.id}: ${job.name}`);

      // Simular processamento baseado no tipo
      let result;
      switch (job.name) {
        case 'analysis':
          result = await this.processAnalysis(job.data);
          break;
        case 'generation':
          result = await this.processGeneration(job.data);
          break;
        case 'optimization':
          result = await this.processOptimization(job.data);
          break;
        case 'export':
          result = await this.processExport(job.data);
          break;
        default:
          result = { status: 'unknown' };
      }

      const processingTime = Date.now() - startTime;
      this.stats.totalProcessingTime += processingTime;
      this.stats.active--;

      return result;
    } catch (error) {
      this.stats.active--;
      throw error;
    }
  }

  /**
   * Processar análise
   */
  private static async processAnalysis(data: any): Promise<any> {
    // Simular análise
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { type: 'analysis', status: 'completed', data };
  }

  /**
   * Processar geração
   */
  private static async processGeneration(data: any): Promise<any> {
    // Simular geração
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return { type: 'generation', status: 'completed', data };
  }

  /**
   * Processar otimização
   */
  private static async processOptimization(data: any): Promise<any> {
    // Simular otimização
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return { type: 'optimization', status: 'completed', data };
  }

  /**
   * Processar export
   */
  private static async processExport(data: any): Promise<any> {
    // Simular export
    await new Promise((resolve) => setTimeout(resolve, 3000));
    return { type: 'export', status: 'completed', data };
  }

  /**
   * Obter estatísticas da fila
   */
  static async getQueueStats(queueName: string): Promise<QueueStats> {
    try {
      const queue = this.queues.get(queueName);
      if (!queue) {
        return {
          pending: 0,
          active: 0,
          completed: 0,
          failed: 0,
          avgWaitTime: 0,
          avgProcessingTime: 0,
          throughput: 0,
        };
      }

      const counts = await queue.getJobCounts();

      return {
        pending: (counts.waiting as number) || 0,
        active: (counts.active as number) || 0,
        completed: this.stats.completed,
        failed: this.stats.failed,
        avgWaitTime: 0,
        avgProcessingTime:
          this.stats.completed > 0 ? this.stats.totalProcessingTime / this.stats.completed : 0,
        throughput: this.stats.completed,
      };
    } catch (error) {
      console.error('[Queue] Error getting queue stats:', error);
      return {
        pending: 0,
        active: 0,
        completed: 0,
        failed: 0,
        avgWaitTime: 0,
        avgProcessingTime: 0,
        throughput: 0,
      };
    }
  }

  /**
   * Limpar fila
   */
  static async clearQueue(queueName: string): Promise<void> {
    try {
      const queue = this.queues.get(queueName);
      if (queue) {
        await (queue as any).clean(0, 'completed');
        await (queue as any).clean(0, 'failed');
        console.log(`[Queue] Cleared queue: ${queueName}`);
      }
    } catch (error) {
      console.error(`[Queue] Error clearing queue ${queueName}:`, error);
    }
  }

  /**
   * Pausar fila
   */
  static async pauseQueue(queueName: string): Promise<void> {
    try {
      const queue = this.queues.get(queueName);
      if (queue) {
        await queue.pause();
        console.log(`[Queue] Paused queue: ${queueName}`);
      }
    } catch (error) {
      console.error(`[Queue] Error pausing queue ${queueName}:`, error);
    }
  }

  /**
   * Retomar fila
   */
  static async resumeQueue(queueName: string): Promise<void> {
    try {
      const queue = this.queues.get(queueName);
      if (queue) {
        await queue.resume();
        console.log(`[Queue] Resumed queue: ${queueName}`);
      }
    } catch (error) {
      console.error(`[Queue] Error resuming queue ${queueName}:`, error);
    }
  }

  /**
   * Fechar todas as filas
   */
  static async closeAll(): Promise<void> {
    try {
      const queuesArray = Array.from(this.queues.entries());
      for (const [name, queue] of queuesArray) {
        await queue.close();
      }

      const workersArray = Array.from(this.workers.entries());
      for (const [name, worker] of workersArray) {
        await worker.close();
      }

      console.log('[Queue] All queues closed');
    } catch (error) {
      console.error('[Queue] Error closing queues:', error);
    }
  }

  /**
   * Obter todas as estatísticas
   */
  static getAllStats(): {
    queues: Map<string, QueueStats>;
    global: { completed: number; failed: number };
  } {
    const queues = new Map<string, QueueStats>();

    const queuesArray = Array.from(this.queues.entries());
    for (const [name] of queuesArray) {
      queues.set(name, {
        pending: this.stats.pending,
        active: this.stats.active,
        completed: this.stats.completed,
        failed: this.stats.failed,
        avgWaitTime: 0,
        avgProcessingTime:
          this.stats.completed > 0 ? this.stats.totalProcessingTime / this.stats.completed : 0,
        throughput: this.stats.completed,
      });
    }

    return {
      queues,
      global: {
        completed: this.stats.completed,
        failed: this.stats.failed,
      },
    };
  }
}
