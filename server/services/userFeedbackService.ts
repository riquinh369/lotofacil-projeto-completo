/**
 * Serviço de feedback loop de usuário
 * Registra se recomendações foram corretas e ajusta modelo
 */

interface UserFeedback {
  userId: string;
  strategyId: string;
  recommendationId: string;
  wasCorrect: boolean;
  confidence: number;
  notes?: string;
  timestamp: Date;
}

interface FeedbackStats {
  totalFeedback: number;
  correctPredictions: number;
  incorrectPredictions: number;
  successRate: number;
  averageConfidence: number;
  recentTrend: 'improving' | 'stable' | 'declining';
}

interface ModelAdjustment {
  strategyId: string;
  weightAdjustment: number;
  confidenceAdjustment: number;
  reason: string;
}

export class UserFeedbackService {
  private feedbackHistory: UserFeedback[] = [];
  private modelWeights: Map<string, number> = new Map();
  private confidenceScores: Map<string, number> = new Map();

  /**
   * Registrar feedback do usuário
   */
  registerFeedback(feedback: Omit<UserFeedback, 'timestamp'>): void {
    const feedbackWithTimestamp: UserFeedback = {
      ...feedback,
      timestamp: new Date(),
    };

    this.feedbackHistory.push(feedbackWithTimestamp);

    console.log(
      `[Feedback] Registrado: ${feedback.strategyId} - ${feedback.wasCorrect ? 'Correto' : 'Incorreto'}`
    );

    // Ajustar modelo baseado no feedback
    this.adjustModelWeights(feedback);
  }

  /**
   * Ajustar pesos do modelo baseado em feedback
   */
  private adjustModelWeights(feedback: Omit<UserFeedback, 'timestamp'>): void {
    const currentWeight = this.modelWeights.get(feedback.strategyId) || 1.0;
    const currentConfidence =
      this.confidenceScores.get(feedback.strategyId) || 0.5;

    let newWeight = currentWeight;
    let newConfidence = currentConfidence;

    if (feedback.wasCorrect) {
      // Aumentar peso se foi correto
      newWeight = Math.min(currentWeight * 1.1, 2.0);
      newConfidence = Math.min(currentConfidence + 0.05, 0.95);

      console.log(
        `[Model] Aumentando peso de ${feedback.strategyId}: ${currentWeight.toFixed(2)} → ${newWeight.toFixed(2)}`
      );
    } else {
      // Diminuir peso se foi incorreto
      newWeight = Math.max(currentWeight * 0.9, 0.5);
      newConfidence = Math.max(currentConfidence - 0.05, 0.1);

      console.log(
        `[Model] Diminuindo peso de ${feedback.strategyId}: ${currentWeight.toFixed(2)} → ${newWeight.toFixed(2)}`
      );
    }

    this.modelWeights.set(feedback.strategyId, newWeight);
    this.confidenceScores.set(feedback.strategyId, newConfidence);
  }

  /**
   * Obter estatísticas de feedback
   */
  getFeedbackStats(): FeedbackStats {
    if (this.feedbackHistory.length === 0) {
      return {
        totalFeedback: 0,
        correctPredictions: 0,
        incorrectPredictions: 0,
        successRate: 0,
        averageConfidence: 0,
        recentTrend: 'stable',
      };
    }

    const correctCount = this.feedbackHistory.filter(
      (f) => f.wasCorrect
    ).length;
    const incorrectCount = this.feedbackHistory.length - correctCount;
    const successRate = correctCount / this.feedbackHistory.length;
    const averageConfidence =
      this.feedbackHistory.reduce((sum, f) => sum + f.confidence, 0) /
      this.feedbackHistory.length;

    // Calcular tendência recente (últimos 10 feedbacks)
    const recentFeedback = this.feedbackHistory.slice(-10);
    const recentSuccessRate =
      recentFeedback.filter((f) => f.wasCorrect).length / recentFeedback.length;
    let recentTrend: 'improving' | 'stable' | 'declining' = 'stable';

    if (recentSuccessRate > successRate + 0.1) {
      recentTrend = 'improving';
    } else if (recentSuccessRate < successRate - 0.1) {
      recentTrend = 'declining';
    }

    return {
      totalFeedback: this.feedbackHistory.length,
      correctPredictions: correctCount,
      incorrectPredictions: incorrectCount,
      successRate,
      averageConfidence,
      recentTrend,
    };
  }

  /**
   * Obter feedback por estratégia
   */
  getFeedbackByStrategy(strategyId: string): {
    totalFeedback: number;
    successRate: number;
    weight: number;
    confidence: number;
  } {
    const strategyFeedback = this.feedbackHistory.filter(
      (f) => f.strategyId === strategyId
    );

    if (strategyFeedback.length === 0) {
      return {
        totalFeedback: 0,
        successRate: 0,
        weight: this.modelWeights.get(strategyId) || 1.0,
        confidence: this.confidenceScores.get(strategyId) || 0.5,
      };
    }

    const correctCount = strategyFeedback.filter((f) => f.wasCorrect).length;
    const successRate = correctCount / strategyFeedback.length;

    return {
      totalFeedback: strategyFeedback.length,
      successRate,
      weight: this.modelWeights.get(strategyId) || 1.0,
      confidence: this.confidenceScores.get(strategyId) || 0.5,
    };
  }

  /**
   * Obter recomendações de ajuste do modelo
   */
  getModelAdjustmentRecommendations(): ModelAdjustment[] {
    const recommendations: ModelAdjustment[] = [];

    // Analisar cada estratégia
    this.modelWeights.forEach((weight, strategyId) => {
      const stats = this.getFeedbackByStrategy(strategyId);

      if (stats.totalFeedback < 5) {
        return; // Ignorar estratégias com pouco feedback
      }

      if (stats.successRate < 0.3) {
        recommendations.push({
          strategyId,
          weightAdjustment: -0.2,
          confidenceAdjustment: -0.1,
          reason: `Taxa de sucesso baixa (${(stats.successRate * 100).toFixed(1)}%)`,
        });
      } else if (stats.successRate > 0.8) {
        recommendations.push({
          strategyId,
          weightAdjustment: 0.2,
          confidenceAdjustment: 0.1,
          reason: `Taxa de sucesso alta (${(stats.successRate * 100).toFixed(1)}%)`,
        });
      }
    });

    return recommendations;
  }

  /**
   * Aplicar recomendações de ajuste
   */
  applyAdjustmentRecommendations(): void {
    const recommendations = this.getModelAdjustmentRecommendations();

    recommendations.forEach((rec) => {
      const currentWeight = this.modelWeights.get(rec.strategyId) || 1.0;
      const currentConfidence =
        this.confidenceScores.get(rec.strategyId) || 0.5;

      const newWeight = Math.max(
        0.5,
        Math.min(2.0, currentWeight + rec.weightAdjustment)
      );
      const newConfidence = Math.max(
        0.1,
        Math.min(0.95, currentConfidence + rec.confidenceAdjustment)
      );

      this.modelWeights.set(rec.strategyId, newWeight);
      this.confidenceScores.set(rec.strategyId, newConfidence);

      console.log(
        `[Model Adjustment] ${rec.strategyId}: ${rec.reason} - Novo peso: ${newWeight.toFixed(2)}`
      );
    });
  }

  /**
   * Obter histórico de feedback
   */
  getFeedbackHistory(limit: number = 50): UserFeedback[] {
    return this.feedbackHistory.slice(-limit);
  }

  /**
   * Obter confiança ajustada para estratégia
   */
  getAdjustedConfidence(strategyId: string, baseConfidence: number): number {
    const weight = this.modelWeights.get(strategyId) || 1.0;
    const confidence = this.confidenceScores.get(strategyId) || 0.5;

    // Combinar confiança base com ajustes do modelo
    return Math.min(0.95, baseConfidence * weight * confidence);
  }

  /**
   * Resetar feedback (apenas para testes)
   */
  resetFeedback(): void {
    this.feedbackHistory = [];
    this.modelWeights.clear();
    this.confidenceScores.clear();
    console.log('[Feedback] Histórico resetado');
  }

  /**
   * Exportar dados de feedback para análise
   */
  exportFeedbackData(): {
    feedbackHistory: UserFeedback[];
    stats: FeedbackStats;
    modelWeights: Record<string, number>;
    confidenceScores: Record<string, number>;
  } {
    return {
      feedbackHistory: this.feedbackHistory,
      stats: this.getFeedbackStats(),
      modelWeights: Object.fromEntries(this.modelWeights),
      confidenceScores: Object.fromEntries(this.confidenceScores),
    };
  }
}

// Instância singleton
export const userFeedbackService = new UserFeedbackService();
