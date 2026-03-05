import { createClient, RedisClientType } from 'redis';

export interface LoadBalancerConfig {
  nodes: string[];
  algorithm: 'round-robin' | 'least-connections' | 'weighted';
  healthCheckInterval: number;
}

export interface NodeHealth {
  nodeId: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  responseTime: number;
  errorRate: number;
  connections: number;
  lastCheck: number;
}

export interface ScalabilityMetrics {
  activeNodes: number;
  totalConnections: number;
  avgResponseTime: number;
  avgErrorRate: number;
  throughput: number;
}

/**
 * Serviço de Escalabilidade Distribuída
 * Implementa load balancing, replicação e auto-scaling
 */
export class ScalabilityService {
  private static redisClient: RedisClientType | null = null;
  private static nodes = new Map<string, NodeHealth>();
  private static currentNode = 0;
  private static stats = {
    totalRequests: 0,
    totalErrors: 0,
    totalResponseTime: 0,
  };

  /**
   * Inicializar serviço
   */
  static async initialize(config: LoadBalancerConfig): Promise<void> {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      this.redisClient = createClient({ url: redisUrl });

      await this.redisClient.connect();

      // Inicializar nodes
      for (const nodeId of config.nodes) {
        this.nodes.set(nodeId, {
          nodeId,
          status: 'healthy',
          responseTime: 0,
          errorRate: 0,
          connections: 0,
          lastCheck: Date.now(),
        });
      }

      // Iniciar health checks
      this.startHealthChecks(config.healthCheckInterval);

      console.log('[Scalability] Service initialized with', config.nodes.length, 'nodes');
    } catch (error) {
      console.error('[Scalability] Error initializing service:', error);
    }
  }

  /**
   * Selecionar node para requisição (Round Robin)
   */
  static selectNodeRoundRobin(): string | null {
    const healthyNodes = Array.from(this.nodes.values()).filter((n) => n.status === 'healthy');

    if (healthyNodes.length === 0) return null;

    const selected = healthyNodes[this.currentNode % healthyNodes.length];
    this.currentNode++;

    return selected.nodeId;
  }

  /**
   * Selecionar node com menos conexões
   */
  static selectNodeLeastConnections(): string | null {
    const healthyNodes = Array.from(this.nodes.values()).filter((n) => n.status === 'healthy');

    if (healthyNodes.length === 0) return null;

    return healthyNodes.reduce((min, node) =>
      node.connections < min.connections ? node : min
    ).nodeId;
  }

  /**
   * Selecionar node com peso
   */
  static selectNodeWeighted(weights: Map<string, number>): string | null {
    const healthyNodes = Array.from(this.nodes.values()).filter((n) => n.status === 'healthy');

    if (healthyNodes.length === 0) return null;

    // Selecionar baseado em peso e performance
    let bestNode = healthyNodes[0];
    let bestScore = 0;

    for (const node of healthyNodes) {
      const weight = weights.get(node.nodeId) || 1;
      const performanceScore = 1 / (node.responseTime + 1);
      const score = weight * performanceScore;

      if (score > bestScore) {
        bestScore = score;
        bestNode = node;
      }
    }

    return bestNode.nodeId;
  }

  /**
   * Registrar métrica de requisição
   */
  static recordRequest(nodeId: string, responseTime: number, error: boolean): void {
    const node = this.nodes.get(nodeId);
    if (!node) return;

    this.stats.totalRequests++;
    this.stats.totalResponseTime += responseTime;

    if (error) {
      this.stats.totalErrors++;
    }

    // Atualizar node
    node.responseTime = (node.responseTime + responseTime) / 2; // Média móvel
    node.errorRate = (node.errorRate + (error ? 1 : 0)) / 2;
  }

  /**
   * Iniciar health checks
   */
  private static startHealthChecks(interval: number): void {
    setInterval(async () => {
      const nodesArray = Array.from(this.nodes.entries());
      for (const [nodeId, node] of nodesArray) {
        try {
          const isHealthy = await this.checkNodeHealth(nodeId);

          if (isHealthy) {
            node.status = node.errorRate > 0.1 ? 'degraded' : 'healthy';
          } else {
            node.status = 'unhealthy';
          }

          node.lastCheck = Date.now();
        } catch (error) {
          console.error(`[Scalability] Error checking node ${nodeId}:`, error);
          node.status = 'unhealthy';
        }
      }
    }, interval);
  }

  /**
   * Verificar saúde do node
   */
  private static async checkNodeHealth(nodeId: string): Promise<boolean> {
    try {
      // Simulação de health check
      const startTime = Date.now();

      // Aqui você faria uma requisição real ao node
      // const response = await fetch(`http://${nodeId}/health`);
      // return response.ok;

      const responseTime = Date.now() - startTime;
      const node = this.nodes.get(nodeId);
      if (node) {
        node.responseTime = responseTime;
      }

      return true;
    } catch (error) {
      console.error(`[Scalability] Health check failed for ${nodeId}:`, error);
      return false;
    }
  }

  /**
   * Replicar dados entre nodes
   */
  static async replicateData(key: string, value: any, nodes: string[]): Promise<void> {
    try {
      if (!this.redisClient) return;

      // Armazenar em Redis para replicação
      await this.redisClient.set(`replicate:${key}`, JSON.stringify(value), {
        EX: 3600, // 1 hora
      });

      console.log(`[Scalability] Data replicated to ${nodes.length} nodes`);
    } catch (error) {
      console.error('[Scalability] Error replicating data:', error);
    }
  }

  /**
   * Obter dados replicados
   */
  static async getReplicatedData(key: string): Promise<any | null> {
    try {
      if (!this.redisClient) return null;

      const value = await this.redisClient.get(`replicate:${key}`);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('[Scalability] Error getting replicated data:', error);
      return null;
    }
  }

  /**
   * Auto-scaling: adicionar node
   */
  static async addNode(nodeId: string): Promise<void> {
    if (this.nodes.has(nodeId)) return;

    this.nodes.set(nodeId, {
      nodeId,
      status: 'healthy',
      responseTime: 0,
      errorRate: 0,
      connections: 0,
      lastCheck: Date.now(),
    });

    console.log(`[Scalability] Added node: ${nodeId}`);
  }

  /**
   * Auto-scaling: remover node
   */
  static async removeNode(nodeId: string): Promise<void> {
    this.nodes.delete(nodeId);
    console.log(`[Scalability] Removed node: ${nodeId}`);
  }

  /**
   * Obter status de todos os nodes
   */
  static getNodesStatus(): NodeHealth[] {
    return Array.from(this.nodes.values());
  }

  /**
   * Obter métricas de escalabilidade
   */
  static getMetrics(): ScalabilityMetrics {
    const healthyNodes = Array.from(this.nodes.values()).filter((n) => n.status === 'healthy');
    const totalConnections = Array.from(this.nodes.values()).reduce((sum, n) => sum + n.connections, 0);
    const avgResponseTime = this.stats.totalRequests > 0 ? this.stats.totalResponseTime / this.stats.totalRequests : 0;
    const avgErrorRate = this.stats.totalRequests > 0 ? this.stats.totalErrors / this.stats.totalRequests : 0;

    return {
      activeNodes: healthyNodes.length,
      totalConnections,
      avgResponseTime,
      avgErrorRate,
      throughput: this.stats.totalRequests,
    };
  }

  /**
   * Circuit breaker: desabilitar node se muitos erros
   */
  static checkCircuitBreaker(nodeId: string, threshold: number = 0.5): boolean {
    const node = this.nodes.get(nodeId);
    if (!node) return false;

    if (node.errorRate > threshold) {
      node.status = 'unhealthy';
      console.warn(`[Scalability] Circuit breaker triggered for ${nodeId}`);
      return true;
    }

    return false;
  }

  /**
   * Resetar circuit breaker
   */
  static resetCircuitBreaker(nodeId: string): void {
    const node = this.nodes.get(nodeId);
    if (node) {
      node.status = 'healthy';
      node.errorRate = 0;
      console.log(`[Scalability] Circuit breaker reset for ${nodeId}`);
    }
  }

  /**
   * Obter recomendações de scaling
   */
  static getScalingRecommendations(): {
    shouldScaleUp: boolean;
    shouldScaleDown: boolean;
    reason: string;
  } {
    const metrics = this.getMetrics();
    const avgErrorRate = metrics.avgErrorRate;
    const activeNodes = metrics.activeNodes;

    if (avgErrorRate > 0.1 && activeNodes < 10) {
      return {
        shouldScaleUp: true,
        shouldScaleDown: false,
        reason: `High error rate (${(avgErrorRate * 100).toFixed(2)}%) detected`,
      };
    }

    if (avgErrorRate < 0.01 && activeNodes > 2) {
      return {
        shouldScaleUp: false,
        shouldScaleDown: true,
        reason: `Low error rate (${(avgErrorRate * 100).toFixed(2)}%) - can reduce nodes`,
      };
    }

    return {
      shouldScaleUp: false,
      shouldScaleDown: false,
      reason: 'System operating normally',
    };
  }

  /**
   * Fechar serviço
   */
  static async close(): Promise<void> {
    if (this.redisClient) {
      await this.redisClient.quit();
    }
    console.log('[Scalability] Service closed');
  }
}
