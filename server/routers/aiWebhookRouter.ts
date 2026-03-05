import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { AIWebhookService } from '../services/aiWebhookService';

/**
 * Router de webhooks para análise contínua da IA
 */
export const aiWebhookRouter = router({
  /**
   * Iniciar análise contínua
   */
  startContinuousAnalysis: publicProcedure
    .input(z.object({ intervalMinutes: z.number().optional() }))
    .mutation(async ({ input }) => {
      await AIWebhookService.startContinuousAnalysis(input.intervalMinutes);
      return {
        status: 'started',
        timestamp: new Date().toISOString(),
        message: 'Análise contínua iniciada',
      };
    }),

  /**
   * Parar análise contínua
   */
  stopContinuousAnalysis: publicProcedure.mutation(async () => {
    AIWebhookService.stopContinuousAnalysis();
    return {
      status: 'stopped',
      timestamp: new Date().toISOString(),
      message: 'Análise contínua parada',
    };
  }),

  /**
   * Executar análise imediatamente
   */
  performAnalysis: publicProcedure.mutation(async () => {
    return await AIWebhookService.performAnalysis();
  }),

  /**
   * Detectar anomalias
   */
  detectAnomalies: publicProcedure.query(async () => {
    const anomalies = await AIWebhookService.detectAnomalies();
    return {
      timestamp: new Date().toISOString(),
      count: anomalies.length,
      anomalies,
    };
  }),

  /**
   * Gerar recomendações
   */
  generateRecommendations: publicProcedure.query(async () => {
    return await AIWebhookService.generateRecommendations();
  }),

  /**
   * Processar feedback
   */
  processFeedback: publicProcedure
    .input(
      z.object({
        proposalId: z.string(),
        success: z.boolean(),
        metrics: z.any(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return await AIWebhookService.processFeedback(input);
    }),

  /**
   * Sincronizar dados externos
   */
  syncExternalData: publicProcedure.mutation(async () => {
    return await AIWebhookService.syncExternalData();
  }),

  /**
   * Obter status dos webhooks
   */
  getStatus: publicProcedure.query(async () => {
    return AIWebhookService.getWebhookStatus();
  }),

  /**
   * Registrar webhook customizado
   */
  registerCustomWebhook: publicProcedure
    .input(
      z.object({
        name: z.string(),
        intervalMinutes: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      // Registrar webhook com callback padrão
      AIWebhookService.registerCustomWebhook(
        input.name,
        async () => {
          console.log(`Webhook ${input.name} executado`);
        },
        input.intervalMinutes
      );

      return {
        status: 'registered',
        name: input.name,
        timestamp: new Date().toISOString(),
      };
    }),

  /**
   * Remover webhook customizado
   */
  removeCustomWebhook: publicProcedure
    .input(z.object({ name: z.string() }))
    .mutation(async ({ input }) => {
      AIWebhookService.removeCustomWebhook(input.name);
      return {
        status: 'removed',
        name: input.name,
        timestamp: new Date().toISOString(),
      };
    }),
});
