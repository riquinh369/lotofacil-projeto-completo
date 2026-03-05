import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import { z } from 'zod';
import { caixaApiService } from '../services/caixaApiService';
import { userFeedbackService } from '../services/userFeedbackService';
import { reportGeneratorService } from '../services/reportGeneratorService';

export const caixaRouter = router({
  // Buscar todos os sorteios históricos
  getAllHistoricalDraws: publicProcedure.query(async () => {
    return await caixaApiService.fetchAllHistoricalDraws();
  }),

  // Buscar sorteios recentes
  getRecentDraws: publicProcedure
    .input(z.object({ days: z.number().optional().default(30) }))
    .query(async ({ input }) => {
      return await caixaApiService.fetchRecentDraws(input.days);
    }),

  // Buscar sorteio específico
  getDrawByNumber: publicProcedure
    .input(z.object({ concursoNumber: z.number() }))
    .query(async ({ input }) => {
      return await caixaApiService.fetchDrawByNumber(input.concursoNumber);
    }),

  // Obter status de sincronização
  getSyncStatus: publicProcedure.query(async () => {
    return caixaApiService.getSyncStatus();
  }),

  // Iniciar sincronização periódica (apenas proprietário)
  startSync: protectedProcedure
    .input(z.object({ intervalHours: z.number().optional().default(24) }))
    .mutation(async ({ input, ctx }) => {
      const ownerId = process.env.OWNER_OPEN_ID;
      if (!ownerId || String(ctx.user?.id) !== String(ownerId)) {
        throw new Error('Apenas o proprietário pode iniciar sincronização');
      }
      caixaApiService.startPeriodicSync(input.intervalHours);
      return { success: true, message: 'Sincronização iniciada' };
    }),

  // Parar sincronização periódica
  stopSync: protectedProcedure.mutation(async ({ ctx }) => {
    const ownerId = process.env.OWNER_OPEN_ID;
    if (!ownerId || String(ctx.user?.id) !== String(ownerId)) {
      throw new Error('Apenas o proprietário pode parar sincronização');
    }
    caixaApiService.stopPeriodicSync();
    return { success: true, message: 'Sincronização parada' };
  }),

  // Validar dados dos sorteios
  validateDraws: publicProcedure
    .input(z.object({ draws: z.array(z.any()) }))
    .query(async ({ input }) => {
      return caixaApiService.validateDraws(input.draws);
    }),

  // Obter estatísticas dos sorteios
  getDrawsStatistics: publicProcedure.query(async () => {
    const draws = await caixaApiService.fetchAllHistoricalDraws();
    return caixaApiService.getDrawsStatistics(draws);
  }),
});

export const feedbackRouter = router({
  // Registrar feedback do usuário
  registerFeedback: protectedProcedure
    .input(
      z.object({
        strategyId: z.string(),
        recommendationId: z.string(),
        wasCorrect: z.boolean(),
        confidence: z.number().min(0).max(1),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      userFeedbackService.registerFeedback({
        userId: String(ctx.user?.id || 'unknown'),
        strategyId: input.strategyId,
        recommendationId: input.recommendationId,
        wasCorrect: input.wasCorrect,
        confidence: input.confidence,
        notes: input.notes,
      });
      return { success: true, message: 'Feedback registrado' };
    }),

  // Obter estatísticas de feedback
  getStats: publicProcedure.query(async () => {
    return userFeedbackService.getFeedbackStats();
  }),

  // Obter feedback por estratégia
  getByStrategy: publicProcedure
    .input(z.object({ strategyId: z.string() }))
    .query(async ({ input }) => {
      return userFeedbackService.getFeedbackByStrategy(input.strategyId);
    }),

  // Obter recomendações de ajuste do modelo
  getAdjustmentRecommendations: publicProcedure.query(async () => {
    return userFeedbackService.getModelAdjustmentRecommendations();
  }),

  // Aplicar recomendações de ajuste
  applyAdjustments: protectedProcedure.mutation(async ({ ctx }) => {
    const ownerId = process.env.OWNER_OPEN_ID;
    if (!ownerId || String(ctx.user?.id) !== String(ownerId)) {
      throw new Error('Apenas o proprietário pode aplicar ajustes');
    }
    userFeedbackService.applyAdjustmentRecommendations();
    return { success: true, message: 'Ajustes aplicados' };
  }),

  // Obter histórico de feedback
  getHistory: protectedProcedure
    .input(z.object({ limit: z.number().optional().default(50) }))
    .query(async ({ input }) => {
      return userFeedbackService.getFeedbackHistory(input.limit);
    }),

  // Obter confiança ajustada
  getAdjustedConfidence: publicProcedure
    .input(
      z.object({
        strategyId: z.string(),
        baseConfidence: z.number().min(0).max(1),
      })
    )
    .query(async ({ input }) => {
      return userFeedbackService.getAdjustedConfidence(
        input.strategyId,
        input.baseConfidence
      );
    }),

  // Exportar dados de feedback
  exportData: protectedProcedure.query(async ({ ctx }) => {
    const ownerId = process.env.OWNER_OPEN_ID;
    if (!ownerId || String(ctx.user?.id) !== String(ownerId)) {
      throw new Error('Apenas o proprietário pode exportar dados');
    }
    return userFeedbackService.exportFeedbackData();
  }),
});

export const reportRouter = router({
  // Gerar relatório personalizado
  generateReport: protectedProcedure
    .input(
      z.object({
        period: z.string(),
        totalGamesGenerated: z.number(),
        winRate: z.number(),
        roi: z.number(),
        favoriteStrategy: z.string(),
        topNumbers: z.array(z.number()),
        patterns: z.array(
          z.object({
            pattern: z.string(),
            frequency: z.number(),
          })
        ),
        recommendations: z.array(z.string()),
        modelAccuracy: z.number(),
        aiConfidence: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const report = await reportGeneratorService.generatePersonalizedReport({
        userName: ctx.user?.name || 'Usuário',
        period: input.period,
        totalGamesGenerated: input.totalGamesGenerated,
        winRate: input.winRate,
        roi: input.roi,
        favoriteStrategy: input.favoriteStrategy,
        topNumbers: input.topNumbers,
        patterns: input.patterns,
        recommendations: input.recommendations,
        modelAccuracy: input.modelAccuracy,
        aiConfidence: input.aiConfidence,
      });
      return report;
    }),

  // Agendar geração de relatório
  scheduleReport: protectedProcedure
    .input(
      z.object({
        cronExpression: z.string(),
        period: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const schedule = reportGeneratorService.scheduleReportGeneration(
        {
          userName: ctx.user?.name || 'Usuário',
          period: input.period,
          totalGamesGenerated: 0,
          winRate: 0,
          roi: 0,
          favoriteStrategy: 'Híbrida',
          topNumbers: [],
          patterns: [],
          recommendations: [],
          modelAccuracy: 0,
          aiConfidence: 0,
        },
        input.cronExpression
      );
      return schedule;
    }),

  // Obter histórico de relatórios
  getHistory: protectedProcedure.query(async ({ ctx }) => {
    return reportGeneratorService.getReportHistory(String(ctx.user?.id || 'unknown'));
  }),
});
