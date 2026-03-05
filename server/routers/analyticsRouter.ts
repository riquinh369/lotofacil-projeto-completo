import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import { z } from 'zod';
import { CaixaRealApiService } from '../services/caixaRealApiService';
import { FeedbackLoopService } from '../services/feedbackLoopService';

export const analyticsRouter = router({
  // Sincronizar sorteios da Caixa
  syncCaixaDraws: protectedProcedure.mutation(async () => {
    try {
      const status = await CaixaRealApiService.syncDrawsRealtime();
      return {
        success: status.status === 'completed',
        message: status.status === 'completed' ? 'Sincronização concluída com sucesso' : 'Erro na sincronização',
        status,
      };
    } catch (error) {
      console.error('[Analytics] Erro ao sincronizar:', error);
      return {
        success: false,
        message: 'Falha ao sincronizar com Caixa',
        status: {
          lastSync: new Date(),
          totalDraws: 0,
          newDraws: 0,
          status: 'error' as const,
          errorMessage: error instanceof Error ? error.message : 'Erro desconhecido',
        },
      };
    }
  }),

  // Obter status de sincronização
  getSyncStatus: publicProcedure.query(async () => {
    return CaixaRealApiService.getSyncStatus();
  }),

  // Obter estatísticas dos sorteios
  getDrawStatistics: publicProcedure.query(async () => {
    return CaixaRealApiService.getDrawStatistics();
  }),

  // Obter últimos sorteios
  getLatestDraws: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(100).default(50) }))
    .query(async ({ input }) => {
      try {
        const draws = await CaixaRealApiService.fetchLatestDraws(input.limit);
        return {
          success: true,
          draws,
          count: draws.length,
        };
      } catch (error) {
        console.error('[Analytics] Erro ao buscar sorteios:', error);
        return {
          success: false,
          draws: [],
          count: 0,
          error: error instanceof Error ? error.message : 'Erro ao buscar sorteios',
        };
      }
    }),

  // Registrar feedback do usuário
  recordFeedback: protectedProcedure
    .input(
      z.object({
        feedbackType: z.enum(['correct', 'incorrect', 'partial', 'useful', 'not_useful']),
        rating: z.number().min(1).max(5).optional(),
        notes: z.string().max(500).optional(),
        concursoNumber: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const success = await FeedbackLoopService.recordFeedback(
          ctx.user?.id || 0,
          input.feedbackType,
          input.rating,
          input.notes,
          input.concursoNumber
        );

        // Atualizar pesos do modelo
        if (success) {
          const modelUpdate = await FeedbackLoopService.updateModelWeights(ctx.user?.id || 0);
          return {
            success: true,
            message: 'Feedback registrado com sucesso',
            modelUpdated: modelUpdate.weightsUpdated,
            newAccuracy: modelUpdate.newAccuracy,
          };
        }

        return {
          success: false,
          message: 'Falha ao registrar feedback',
        };
      } catch (error) {
        console.error('[Analytics] Erro ao registrar feedback:', error);
        return {
          success: false,
          message: error instanceof Error ? error.message : 'Erro ao registrar feedback',
        };
      }
    }),

  // Obter métricas de acurácia do usuário
  getAccuracyMetrics: protectedProcedure.query(async ({ ctx }) => {
    return FeedbackLoopService.getAccuracyMetrics(ctx.user?.id || 0);
  }),

  // Obter feedback recente
  getRecentFeedback: protectedProcedure
    .input(z.object({ limit: z.number().min(1).max(50).default(20) }))
    .query(async ({ input, ctx }) => {
      return FeedbackLoopService.getRecentFeedback(ctx.user?.id || 0, input.limit);
    }),

  // Obter tendência de acurácia
  getAccuracyTrend: protectedProcedure
    .input(z.object({ days: z.number().min(1).max(365).default(30) }))
    .query(async ({ input, ctx }) => {
      return FeedbackLoopService.getAccuracyTrend(ctx.user?.id || 0, input.days);
    }),

  // Validar números de jogo
  validateGameNumbers: publicProcedure
    .input(z.object({ numbers: z.array(z.number()).length(15) }))
    .query(async ({ input }) => {
      const isValid = await CaixaRealApiService.validateDrawNumbers(input.numbers);
      return {
        valid: isValid,
        message: isValid ? 'Números válidos para Lotofácil' : 'Números inválidos para Lotofácil',
      };
    }),

  // Obter dashboard de análise
  getAnalyticsDashboard: protectedProcedure.query(async ({ ctx }) => {
    try {
      const [metrics, recentFeedback, trend, syncStatus, statistics] = await Promise.all([
        FeedbackLoopService.getAccuracyMetrics(ctx.user?.id || 0),
        FeedbackLoopService.getRecentFeedback(ctx.user?.id || 0, 10),
        FeedbackLoopService.getAccuracyTrend(ctx.user?.id || 0, 30),
        CaixaRealApiService.getSyncStatus(),
        CaixaRealApiService.getDrawStatistics(),
      ]);

      return {
        metrics,
        recentFeedback,
        trend,
        syncStatus,
        statistics,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('[Analytics] Erro ao obter dashboard:', error);
      throw new Error('Falha ao obter dashboard de análise');
    }
  }),
});
