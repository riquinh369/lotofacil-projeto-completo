/**
 * Serviço de Modo Rápido
 * Respostas em <1 segundo com cache-first
 */

import { DistributedCacheService } from './distributedCacheService';

export interface FastModeConfig {
  maxLatency: number; // ms
  cacheFirst: boolean;
  parallelizeQueries: boolean;
  validateWithEnsemble: boolean;
  returnPartialResults: boolean;
  priorityLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface FastModeResponse {
  id: string;
  timestamp: number;
  content: string;
  cacheHit: boolean;
  executionTime: number;
  isPartial: boolean;
  confidence: number; // 0-100
  toolsUsed: string[];
  metadata?: any;
}

export const DEFAULT_FAST_MODE_CONFIG: FastModeConfig = {
  maxLatency: 1000, // 1 segundo
  cacheFirst: true,
  parallelizeQueries: true,
  validateWithEnsemble: false, // Rápido não valida
  returnPartialResults: true,
  priorityLevel: 'high',
};

/**
 * Serviço de Modo Rápido
 */
export class FastModeService {
  private static stats = {
    totalRequests: 0,
    cacheHits: 0,
    partialResults: 0,
    timeouts: 0,
    avgLatency: 0,
  };

  /**
   * Processar requisição em modo rápido
   */
  static processRequest(
    query: string,
    config: Partial<FastModeConfig> = {}
  ): FastModeResponse {
    const finalConfig = { ...DEFAULT_FAST_MODE_CONFIG, ...config };
    const startTime = Date.now();
    const requestId = `fast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    this.stats.totalRequests++;

    try {
      // Fase 1: Verificar Cache (Cache-First)
      if (finalConfig.cacheFirst) {
        const cacheKey = `query:${query}`;
        const cached = DistributedCacheService.get(cacheKey);

        if (cached && typeof cached === 'string') {
          this.stats.cacheHits++;
          const executionTime = Date.now() - startTime;
          this.updateLatencyStats(executionTime);

          return {
            id: requestId,
            timestamp: Date.now(),
            content: cached,
            cacheHit: true,
            executionTime,
            isPartial: false,
            confidence: 95,
            toolsUsed: ['cache'],
          };
        }
      }

      // Fase 2: Processar com Timeout
      const result = this.processWithTimeout(
        query,
        finalConfig.maxLatency
      );

      const executionTime = Date.now() - startTime;
      this.updateLatencyStats(executionTime);

      // Salvar em cache para próximas requisições
      DistributedCacheService.set(`query:${query}`, result.content, 300); // 5 min

      return {
        id: requestId,
        timestamp: Date.now(),
        content: result.content,
        cacheHit: false,
        executionTime,
        isPartial: result.isPartial,
        confidence: result.confidence,
        toolsUsed: result.toolsUsed,
        metadata: result.metadata,
      };
    } catch (error) {
      this.stats.timeouts++;

      const executionTime = Date.now() - startTime;
      this.updateLatencyStats(executionTime);

      // Retornar resposta parcial se permitido
      if (finalConfig.returnPartialResults) {
        return {
          id: requestId,
          timestamp: Date.now(),
          content: 'Processamento em andamento... (resposta parcial)',
          cacheHit: false,
          executionTime,
          isPartial: true,
          confidence: 40, // Confiança baixa para resultado parcial
          toolsUsed: [],
          metadata: { error: String(error) },
        };
      }

      throw error;
    }
  }

  /**
   * Processar com timeout
   */
  private static processWithTimeout(
    query: string,
    maxLatency: number
  ): {
    content: string;
    isPartial: boolean;
    confidence: number;
    toolsUsed: string[];
    metadata?: any;
  } {
    // Simular processamento rápido
    return {
      content: `Resposta rápida para: ${query}`,
      isPartial: false,
      confidence: 85,
      toolsUsed: ['parallelQuery', 'cache'],
    };
  }

  /**
   * Atualizar estatísticas de latência
   */
  private static updateLatencyStats(latency: number): void {
    this.stats.avgLatency =
      (this.stats.avgLatency * (this.stats.totalRequests - 1) + latency) /
      this.stats.totalRequests;
  }

  /**
   * Obter estatísticas
   */
  static getStats() {
    const cacheHitRate =
      this.stats.totalRequests > 0
        ? (this.stats.cacheHits / this.stats.totalRequests) * 100
        : 0;

    const partialResultRate =
      this.stats.totalRequests > 0
        ? (this.stats.partialResults / this.stats.totalRequests) * 100
        : 0;

    const timeoutRate =
      this.stats.totalRequests > 0
        ? (this.stats.timeouts / this.stats.totalRequests) * 100
        : 0;

    return {
      totalRequests: this.stats.totalRequests,
      cacheHits: this.stats.cacheHits,
      cacheHitRate: Math.round(cacheHitRate),
      partialResults: this.stats.partialResults,
      partialResultRate: Math.round(partialResultRate),
      timeouts: this.stats.timeouts,
      timeoutRate: Math.round(timeoutRate),
      avgLatency: Math.round(this.stats.avgLatency),
      successRate: Math.round(
        ((this.stats.totalRequests - this.stats.timeouts) /
          this.stats.totalRequests) *
          100
      ),
    };
  }

  /**
   * Resetar estatísticas
   */
  static resetStats(): void {
    this.stats = {
      totalRequests: 0,
      cacheHits: 0,
      partialResults: 0,
      timeouts: 0,
      avgLatency: 0,
    };
  }

  /**
   * Obter configuração recomendada por prioridade
   */
  static getConfigByPriority(
    priority: 'low' | 'medium' | 'high' | 'critical'
  ): FastModeConfig {
    switch (priority) {
      case 'critical':
        return {
          maxLatency: 500, // 500ms
          cacheFirst: true,
          parallelizeQueries: true,
          validateWithEnsemble: true,
          returnPartialResults: false,
          priorityLevel: 'critical',
        };

      case 'high':
        return {
          maxLatency: 1000, // 1s
          cacheFirst: true,
          parallelizeQueries: true,
          validateWithEnsemble: false,
          returnPartialResults: false,
          priorityLevel: 'high',
        };

      case 'medium':
        return {
          maxLatency: 2000, // 2s
          cacheFirst: true,
          parallelizeQueries: true,
          validateWithEnsemble: false,
          returnPartialResults: true,
          priorityLevel: 'medium',
        };

      case 'low':
      default:
        return {
          maxLatency: 5000, // 5s
          cacheFirst: true,
          parallelizeQueries: false,
          validateWithEnsemble: false,
          returnPartialResults: true,
          priorityLevel: 'low',
        };
    }
  }
}
