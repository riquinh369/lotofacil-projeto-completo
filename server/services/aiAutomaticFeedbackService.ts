import { invokeLLM } from '../_core/llm';

/**
 * Serviço de feedback automático para IA aprender com sucessos e falhas
 */
export class AIAutomaticFeedbackService {
  private static feedbackHistory: any[] = [];
  private static learningPatterns: Map<string, any> = new Map();

  /**
   * Registrar feedback de melhoria aplicada
   */
  static async recordFeedback(data: {
    proposalId: string;
    type: string;
    success: boolean;
    metrics: {
      executionTime?: number;
      codeQuality?: number;
      testsPassed?: number;
      totalTests?: number;
      performanceImprovement?: number;
      securityScore?: number;
      userSatisfaction?: number;
    };
    errorMessage?: string;
    notes?: string;
  }) {
    const feedbackRecord = {
      id: `feedback-${Date.now()}`,
      ...data,
      timestamp: new Date().toISOString(),
      analyzed: false,
    };

    this.feedbackHistory.push(feedbackRecord);

    // Manter apenas últimos 1000 feedbacks
    if (this.feedbackHistory.length > 1000) {
      this.feedbackHistory = this.feedbackHistory.slice(-1000);
    }

    // Analisar feedback automaticamente
    await this.analyzeFeedback(feedbackRecord);

    return feedbackRecord;
  }

  /**
   * Analisar feedback e extrair padrões de aprendizado
   */
  private static async analyzeFeedback(feedback: any) {
    try {
      const successRate = this.calculateSuccessRate(feedback.type);
      const commonErrors = this.identifyCommonErrors(feedback.type);

      // Armazenar padrão de aprendizado
      this.learningPatterns.set(feedback.type, {
        successRate,
        commonErrors,
        averageMetrics: this.calculateAverageMetrics(feedback.type),
        lastUpdated: new Date().toISOString(),
      });

      // Se falhou, gerar análise de por que falhou
      if (!feedback.success) {
        await this.analyzeFailure(feedback);
      } else {
        // Se sucesso, extrair boas práticas
        await this.extractBestPractices(feedback);
      }

      feedback.analyzed = true;
    } catch (error) {
      console.error('Erro ao analisar feedback:', error);
    }
  }

  /**
   * Analisar falha e gerar insights
   */
  private static async analyzeFailure(feedback: any) {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em análise de falhas. Analise por que a melhoria falhou e sugira como evitar no futuro.
Forneça insights acionáveis e específicos.`,
          },
          {
            role: 'user',
            content: `Tipo: ${feedback.type}
Erro: ${feedback.errorMessage || 'Não especificado'}
Métricas: ${JSON.stringify(feedback.metrics)}
Notas: ${feedback.notes || 'Nenhuma'}`,
          },
        ],
      });

      const analysis =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      feedback.failureAnalysis = analysis;
      feedback.learningPoints = this.extractLearningPoints(analysis);
    } catch (error) {
      console.error('Erro ao analisar falha:', error);
    }
  }

  /**
   * Extrair boas práticas de sucessos
   */
  private static async extractBestPractices(feedback: any) {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em boas práticas. Analise o sucesso e extraia as melhores práticas que levaram ao sucesso.
Forneça padrões reutilizáveis.`,
          },
          {
            role: 'user',
            content: `Tipo: ${feedback.type}
Métricas: ${JSON.stringify(feedback.metrics)}
Notas: ${feedback.notes || 'Nenhuma'}`,
          },
        ],
      });

      const practices =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      feedback.bestPractices = practices;
      feedback.successPatterns = this.extractSuccessPatterns(practices);
    } catch (error) {
      console.error('Erro ao extrair boas práticas:', error);
    }
  }

  /**
   * Calcular taxa de sucesso por tipo
   */
  private static calculateSuccessRate(type: string): number {
    const feedbacks = this.feedbackHistory.filter((f) => f.type === type);
    if (feedbacks.length === 0) return 0;

    const successful = feedbacks.filter((f) => f.success).length;
    return successful / feedbacks.length;
  }

  /**
   * Identificar erros comuns
   */
  private static identifyCommonErrors(type: string): string[] {
    const feedbacks = this.feedbackHistory.filter((f) => f.type === type && !f.success);
    const errors: Map<string, number> = new Map();

    feedbacks.forEach((f) => {
      if (f.errorMessage) {
        const count = errors.get(f.errorMessage) || 0;
        errors.set(f.errorMessage, count + 1);
      }
    });

    // Retornar erros mais comuns
    return Array.from(errors.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map((e) => e[0]);
  }

  /**
   * Calcular métricas médias
   */
  private static calculateAverageMetrics(type: string) {
    const feedbacks = this.feedbackHistory.filter((f) => f.type === type && f.success);
    if (feedbacks.length === 0) return {};

    const metrics: any = {};
    const keys = Object.keys(feedbacks[0].metrics);

    keys.forEach((key) => {
      const values = feedbacks
        .map((f) => f.metrics[key])
        .filter((v) => typeof v === 'number');
      if (values.length > 0) {
        metrics[key] = values.reduce((a, b) => a + b, 0) / values.length;
      }
    });

    return metrics;
  }

  /**
   * Extrair pontos de aprendizado
   */
  private static extractLearningPoints(analysis: string): string[] {
    // Simples extração de pontos-chave
    const lines = analysis.split('\n').filter((l) => l.trim().length > 0);
    return lines.slice(0, 5);
  }

  /**
   * Extrair padrões de sucesso
   */
  private static extractSuccessPatterns(practices: string): string[] {
    const lines = practices.split('\n').filter((l) => l.trim().length > 0);
    return lines.slice(0, 5);
  }

  /**
   * Obter recomendações baseado em feedback histórico
   */
  static async getRecommendations() {
    try {
      const patterns = Array.from(this.learningPatterns.entries()).map(([type, data]) => ({
        type,
        ...data,
      }));

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em otimização. Baseado nos padrões de aprendizado, forneça recomendações para melhorar futuras propostas.`,
          },
          {
            role: 'user',
            content: `Padrões de aprendizado:\n${JSON.stringify(patterns, null, 2)}`,
          },
        ],
      });

      const recommendations =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      return {
        timestamp: new Date().toISOString(),
        recommendations,
        patterns,
      };
    } catch (error) {
      console.error('Erro ao gerar recomendações:', error);
      throw error;
    }
  }

  /**
   * Obter estatísticas de feedback
   */
  static getStatistics() {
    const total = this.feedbackHistory.length;
    const successful = this.feedbackHistory.filter((f) => f.success).length;
    const failed = total - successful;

    const byType: Map<string, { success: number; failed: number }> = new Map();

    this.feedbackHistory.forEach((f) => {
      const current = byType.get(f.type) || { success: 0, failed: 0 };
      if (f.success) {
        current.success++;
      } else {
        current.failed++;
      }
      byType.set(f.type, current);
    });

    return {
      timestamp: new Date().toISOString(),
      total,
      successful,
      failed,
      successRate: total > 0 ? (successful / total * 100).toFixed(1) : '0',
      byType: Object.fromEntries(byType),
      patterns: Object.fromEntries(this.learningPatterns),
    };
  }

  /**
   * Obter histórico de feedback
   */
  static getHistory(limit: number = 50) {
    return {
      timestamp: new Date().toISOString(),
      total: this.feedbackHistory.length,
      limit,
      history: this.feedbackHistory.slice(-limit).reverse(),
    };
  }

  /**
   * Limpar histórico antigo
   */
  static clearOldFeedback(daysOld: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const beforeCount = this.feedbackHistory.length;
    this.feedbackHistory = this.feedbackHistory.filter((f) => {
      return new Date(f.timestamp) > cutoffDate;
    });

    return {
      removed: beforeCount - this.feedbackHistory.length,
      remaining: this.feedbackHistory.length,
    };
  }

  /**
   * Exportar aprendizados para treinamento futuro
   */
  static exportLearnings() {
    return {
      timestamp: new Date().toISOString(),
      feedbackCount: this.feedbackHistory.length,
      patterns: Object.fromEntries(this.learningPatterns),
      successRate: this.feedbackHistory.length > 0
        ? (this.feedbackHistory.filter((f) => f.success).length / this.feedbackHistory.length * 100).toFixed(1)
        : '0',
      learnings: {
        bestPractices: this.extractBestPracticesFromHistory(),
        commonFailures: this.extractCommonFailures(),
        recommendations: this.generateLearningRecommendations(),
      },
    };
  }

  /**
   * Extrair melhores práticas do histórico
   */
  private static extractBestPracticesFromHistory(): string[] {
    const successful = this.feedbackHistory.filter((f) => f.success && f.bestPractices);
    const practices: string[] = [];

    successful.forEach((f) => {
      if (f.successPatterns) {
        practices.push(...f.successPatterns);
      }
    });

    return Array.from(new Set(practices)).slice(0, 10);
  }

  /**
   * Extrair falhas comuns
   */
  private static extractCommonFailures(): string[] {
    const failed = this.feedbackHistory.filter((f) => !f.success && f.failureAnalysis);
    const failures: string[] = [];

    failed.forEach((f) => {
      if (f.learningPoints) {
        failures.push(...f.learningPoints);
      }
    });

    return Array.from(new Set(failures)).slice(0, 10);
  }

  /**
   * Gerar recomendações de aprendizado
   */
  private static generateLearningRecommendations(): string[] {
    const recommendations: string[] = [];

    // Analisar padrões de sucesso
    this.learningPatterns.forEach((pattern, type) => {
      if (pattern.successRate > 0.8) {
        recommendations.push(`${type} tem alta taxa de sucesso (${(pattern.successRate * 100).toFixed(1)}%) - continuar usando`);
      } else if (pattern.successRate < 0.3) {
        recommendations.push(`${type} tem baixa taxa de sucesso (${(pattern.successRate * 100).toFixed(1)}%) - revisar abordagem`);
      }
    });

    return recommendations;
  }
}
