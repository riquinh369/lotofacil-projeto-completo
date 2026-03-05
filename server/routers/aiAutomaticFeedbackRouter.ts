import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { AIAutomaticFeedbackService } from '../services/aiAutomaticFeedbackService';

/**
 * Router de feedback automático para IA aprender
 */
export const aiAutomaticFeedbackRouter = router({
  /**
   * Registrar feedback de melhoria
   */
  recordFeedback: publicProcedure
    .input(
      z.object({
        proposalId: z.string(),
        type: z.string(),
        success: z.boolean(),
        metrics: z.object({
          executionTime: z.number().optional(),
          codeQuality: z.number().optional(),
          testsPassed: z.number().optional(),
          totalTests: z.number().optional(),
          performanceImprovement: z.number().optional(),
          securityScore: z.number().optional(),
          userSatisfaction: z.number().optional(),
        }),
        errorMessage: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return await AIAutomaticFeedbackService.recordFeedback(input);
    }),

  /**
   * Obter recomendações baseado em feedback
   */
  getRecommendations: publicProcedure.query(async () => {
    return await AIAutomaticFeedbackService.getRecommendations();
  }),

  /**
   * Obter estatísticas de feedback
   */
  getStatistics: publicProcedure.query(async () => {
    return AIAutomaticFeedbackService.getStatistics();
  }),

  /**
   * Obter histórico de feedback
   */
  getHistory: publicProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return AIAutomaticFeedbackService.getHistory(input.limit);
    }),

  /**
   * Limpar feedback antigo
   */
  clearOldFeedback: publicProcedure
    .input(z.object({ daysOld: z.number().optional() }))
    .mutation(async ({ input }) => {
      return AIAutomaticFeedbackService.clearOldFeedback(input.daysOld);
    }),

  /**
   * Exportar aprendizados
   */
  exportLearnings: publicProcedure.query(async () => {
    return AIAutomaticFeedbackService.exportLearnings();
  }),
});
