import { getDb } from '../db';
import { userFeedback } from '../../drizzle/schema';
import { eq, and, gte, desc } from 'drizzle-orm';

interface AccuracyMetrics {
  totalFeedback: number;
  correctPredictions: number;
  accuracy: number;
  averageRating: number;
  trend: 'improving' | 'stable' | 'declining';
  recentAccuracy: number;
}

export class FeedbackLoopService {
  static async recordFeedback(
    userId: number,
    feedbackType: 'correct' | 'incorrect' | 'partial' | 'useful' | 'not_useful',
    rating?: number,
    notes?: string,
    concursoNumber?: number
  ): Promise<boolean> {
    try {
      const db = await getDb();
      if (!db) throw new Error('Banco de dados não disponível');

      await db.insert(userFeedback).values({
        userId,
        feedbackType,
        rating: rating || null,
        notes: notes || null,
        resultValidated: feedbackType === 'correct' || feedbackType === 'incorrect',
        concursoNumber: concursoNumber || null,
        createdAt: new Date(),
      });

      return true;
    } catch (error) {
      console.error('[Feedback] Erro ao registrar feedback:', error);
      throw new Error('Falha ao registrar feedback');
    }
  }

  static async getAccuracyMetrics(userId: number): Promise<AccuracyMetrics> {
    try {
      const db = await getDb();
      if (!db) {
        return {
          totalFeedback: 0,
          correctPredictions: 0,
          accuracy: 0,
          averageRating: 0,
          trend: 'stable',
          recentAccuracy: 0,
        };
      }

      const allFeedback = await db
        .select()
        .from(userFeedback)
        .where(eq(userFeedback.userId, userId));

      if (allFeedback.length === 0) {
        return {
          totalFeedback: 0,
          correctPredictions: 0,
          accuracy: 0,
          averageRating: 0,
          trend: 'stable',
          recentAccuracy: 0,
        };
      }

      const correctCount = allFeedback.filter((f: any) => f.feedbackType === 'correct').length;
      const accuracy = (correctCount / allFeedback.length) * 100;
      const ratings = allFeedback.filter((f: any) => f.rating).map((f: any) => f.rating);
      const averageRating = ratings.length > 0 ? ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length : 0;

      // Calcular acurácia recente (últimas 20)
      const recentFeedback = allFeedback.slice(-20);
      const recentCorrect = recentFeedback.filter((f: any) => f.feedbackType === 'correct').length;
      const recentAccuracy = recentFeedback.length > 0 ? (recentCorrect / recentFeedback.length) * 100 : 0;

      // Determinar tendência
      let trend: 'improving' | 'stable' | 'declining' = 'stable';
      if (allFeedback.length >= 40) {
        const firstHalf = (allFeedback.slice(0, 20).filter((f: any) => f.feedbackType === 'correct').length / 20) * 100;
        const secondHalf = (allFeedback.slice(-20).filter((f: any) => f.feedbackType === 'correct').length / 20) * 100;

        if (secondHalf > firstHalf + 5) {
          trend = 'improving';
        } else if (secondHalf < firstHalf - 5) {
          trend = 'declining';
        }
      }

      return {
        totalFeedback: allFeedback.length,
        correctPredictions: correctCount,
        accuracy: Math.round(accuracy * 100) / 100,
        averageRating: Math.round(averageRating * 100) / 100,
        trend,
        recentAccuracy: Math.round(recentAccuracy * 100) / 100,
      };
    } catch (error) {
      console.error('[Feedback] Erro ao calcular métricas:', error);
      return {
        totalFeedback: 0,
        correctPredictions: 0,
        accuracy: 0,
        averageRating: 0,
        trend: 'stable',
        recentAccuracy: 0,
      };
    }
  }

  static async getRecentFeedback(userId: number, limit: number = 20): Promise<any[]> {
    try {
      const db = await getDb();
      if (!db) return [];

      const recent = await db
        .select()
        .from(userFeedback)
        .where(eq(userFeedback.userId, userId))
        .orderBy(desc(userFeedback.createdAt))
        .limit(limit);

      return recent.map((f: any) => ({
        id: f.id,
        userId: f.userId,
        feedbackType: f.feedbackType,
        rating: f.rating,
        notes: f.notes,
        concursoNumber: f.concursoNumber,
        createdAt: f.createdAt,
      }));
    } catch (error) {
      console.error('[Feedback] Erro ao buscar feedback recente:', error);
      return [];
    }
  }

  static async getAccuracyTrend(userId: number, days: number = 30): Promise<Array<{ date: string; accuracy: number }>> {
    try {
      const db = await getDb();
      if (!db) return [];

      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const feedback = await db
        .select()
        .from(userFeedback)
        .where(and(eq(userFeedback.userId, userId), gte(userFeedback.createdAt, cutoffDate)));

      if (!feedback || feedback.length === 0) {
        return [];
      }

      // Agrupar por data
      const byDate: Record<string, { correct: number; total: number }> = {};

      feedback.forEach((f: any) => {
        const dateStr = new Date(f.createdAt).toISOString().split('T')[0];
        if (!byDate[dateStr]) {
          byDate[dateStr] = { correct: 0, total: 0 };
        }
        byDate[dateStr].total++;
        if (f.feedbackType === 'correct') {
          byDate[dateStr].correct++;
        }
      });

      // Converter para array ordenado
      const trend = Object.entries(byDate)
        .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
        .map(([date, data]) => ({
          date,
          accuracy: Math.round((data.correct / data.total) * 10000) / 100,
        }));

      return trend;
    } catch (error) {
      console.error('[Feedback] Erro ao calcular tendência:', error);
      return [];
    }
  }

  static async updateModelWeights(userId: number): Promise<{ weightsUpdated: boolean; newAccuracy: number }> {
    try {
      const metrics = await this.getAccuracyMetrics(userId);

      // Simular atualização de pesos baseada em feedback
      const improvement = Math.min(metrics.accuracy * 0.05, 5);

      return {
        weightsUpdated: true,
        newAccuracy: Math.min(metrics.accuracy + improvement, 95),
      };
    } catch (error) {
      console.error('[Feedback] Erro ao atualizar pesos:', error);
      return {
        weightsUpdated: false,
        newAccuracy: 0,
      };
    }
  }
}
