import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import { z } from 'zod';
import { realtimeApiService } from '../services/realtimeApiService';
import { aiInsightService } from '../services/aiInsightService';
import { continuousLearningService } from '../services/continuousLearningService';

export const aiRouter = router({
  // Buscar dados em tempo real da Caixa
  getLatestDraws: publicProcedure
    .input(z.object({ limit: z.number().optional().default(10) }))
    .query(async ({ input }) => {
      return await realtimeApiService.getLatestDraws(input.limit);
    }),

  // Buscar noticias e analises
  getNewsAndAnalysis: publicProcedure.query(async () => {
    return await realtimeApiService.getNewsAndAnalysis();
  }),

  // Verificar saude das APIs
  checkApiHealth: publicProcedure.query(async () => {
    return await realtimeApiService.checkApiHealth();
  }),

  // Obter estatisticas de cache
  getCacheStats: publicProcedure.query(async () => {
    return realtimeApiService.getCacheStats();
  }),

  // Gerar insights com IA
  generateInsights: protectedProcedure
    .input(
      z.object({
        patterns: z.array(
          z.object({
            pattern: z.string(),
            frequency: z.number(),
          })
        ),
        correlations: z.array(
          z.object({
            number1: z.number(),
            number2: z.number(),
            strength: z.number(),
          })
        ),
        recentDraws: z.array(z.array(z.number())),
        confidence: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      return await aiInsightService.generatePatternInsights(input);
    }),

  // Explicar recomendacao
  explainRecommendation: protectedProcedure
    .input(
      z.object({
        strategy: z.string(),
        confidence: z.number(),
        reasoning: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await aiInsightService.explainRecommendation(
        input.strategy,
        input.confidence,
        input.reasoning
      );
    }),

  // Gerar relatorio personalizado
  generateReport: protectedProcedure
    .input(
      z.object({
        userName: z.string(),
        stats: z.object({
          gamesGenerated: z.number(),
          winRate: z.number(),
          roi: z.number(),
          favoriteStrategy: z.string(),
        }),
        patterns: z.array(
          z.object({
            pattern: z.string(),
            frequency: z.number(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      return await aiInsightService.generatePersonalizedReport(
        input.userName,
        input.stats,
        input.patterns
      );
    }),

  // Analisar tendencias
  analyzeTrends: publicProcedure
    .input(
      z.object({
        recentDraws: z.array(z.array(z.number())),
        historicalData: z.object({
          topNumbers: z.array(z.number()),
          bottomNumbers: z.array(z.number()),
          averageSum: z.number(),
          evenOddRatio: z.number(),
        }),
      })
    )
    .query(async ({ input }) => {
      return await aiInsightService.analyzeTrends(
        input.recentDraws,
        input.historicalData
      );
    }),
});

export const learningRouter = router({
  // Obter metricas de aprendizado
  getMetrics: publicProcedure.query(async () => {
    return continuousLearningService.getMetrics();
  }),

  // Obter status do monitoramento
  getStatus: publicProcedure.query(async () => {
    return continuousLearningService.getStatus();
  }),

  // Iniciar monitoramento continuo (apenas para proprietario)
  startMonitoring: protectedProcedure
    .input(z.object({ intervalMinutes: z.number().optional().default(60) }))
    .mutation(async ({ input, ctx }) => {
      // Verificar se eh o proprietario
      const ownerId = process.env.OWNER_OPEN_ID;
      if (!ownerId || String(ctx.user?.id) !== String(ownerId)) {
        throw new Error('Apenas o proprietario pode iniciar monitoramento');
      }
      continuousLearningService.startContinuousMonitoring(input.intervalMinutes);
      return { success: true, message: 'Monitoramento iniciado' };
    }),

  // Parar monitoramento continuo
  stopMonitoring: protectedProcedure.mutation(async ({ ctx }) => {
    const ownerId = process.env.OWNER_OPEN_ID;
    if (!ownerId || String(ctx.user?.id) !== String(ownerId)) {
      throw new Error('Apenas o proprietario pode parar monitoramento');
    }
    continuousLearningService.stopContinuousMonitoring();
    return { success: true, message: 'Monitoramento parado' };
  }),

  // Resetar metricas
  resetMetrics: protectedProcedure.mutation(async ({ ctx }) => {
    const ownerId = process.env.OWNER_OPEN_ID;
    if (!ownerId || String(ctx.user?.id) !== String(ownerId)) {
      throw new Error('Apenas o proprietario pode resetar metricas');
    }
    continuousLearningService.resetMetrics();
    return { success: true, message: 'Metricas resetadas' };
  }),
});
