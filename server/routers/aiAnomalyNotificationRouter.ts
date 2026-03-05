import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { AIAnomalyNotificationService } from '../services/aiAnomalyNotificationService';

/**
 * Router para notificações de anomalias
 */
export const aiAnomalyNotificationRouter = router({
  /**
   * Detectar e notificar anomalias
   */
  detectAndNotify: publicProcedure.mutation(async () => {
    return await AIAnomalyNotificationService.detectAndNotify();
  }),

  /**
   * Notificar sobre oportunidades críticas
   */
  notifyCriticalOpportunities: publicProcedure.mutation(async () => {
    return await AIAnomalyNotificationService.notifyCriticalOpportunities();
  }),

  /**
   * Atualizar preferências
   */
  updatePreferences: publicProcedure
    .input(
      z.object({
        highSeverity: z.boolean().optional(),
        mediumSeverity: z.boolean().optional(),
        lowSeverity: z.boolean().optional(),
        criticalOpportunities: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return AIAnomalyNotificationService.updatePreferences(input);
    }),

  /**
   * Obter preferências
   */
  getPreferences: publicProcedure.query(async () => {
    return AIAnomalyNotificationService.getPreferences();
  }),

  /**
   * Obter histórico
   */
  getHistory: publicProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return AIAnomalyNotificationService.getNotificationHistory(input.limit);
    }),

  /**
   * Limpar histórico antigo
   */
  clearOldNotifications: publicProcedure
    .input(z.object({ hoursOld: z.number().optional() }))
    .mutation(async ({ input }) => {
      return AIAnomalyNotificationService.clearOldNotifications(input.hoursOld);
    }),

  /**
   * Obter estatísticas
   */
  getStatistics: publicProcedure.query(async () => {
    return AIAnomalyNotificationService.getStatistics();
  }),
});
