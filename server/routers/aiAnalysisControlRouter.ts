import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { AIContinuousAnalysisInitializer } from '../services/aiContinuousAnalysisInitializer';

/**
 * Router para controlar análise contínua da IA
 */
export const aiAnalysisControlRouter = router({
  /**
   * Inicializar análise contínua
   */
  initialize: publicProcedure
    .input(z.object({ intervalMinutes: z.number().optional() }))
    .mutation(async ({ input }) => {
      await AIContinuousAnalysisInitializer.initialize(input.intervalMinutes);
      return {
        status: 'initialized',
        timestamp: new Date().toISOString(),
      };
    }),

  /**
   * Parar análise contínua
   */
  stop: publicProcedure.mutation(async () => {
    await AIContinuousAnalysisInitializer.stop();
    return {
      status: 'stopped',
      timestamp: new Date().toISOString(),
    };
  }),

  /**
   * Obter status
   */
  getStatus: publicProcedure.query(async () => {
    return AIContinuousAnalysisInitializer.getStatus();
  }),

  /**
   * Alterar intervalo
   */
  changeInterval: publicProcedure
    .input(z.object({ intervalMinutes: z.number() }))
    .mutation(async ({ input }) => {
      return await AIContinuousAnalysisInitializer.changeInterval(input.intervalMinutes);
    }),

  /**
   * Executar análise manualmente
   */
  runNow: publicProcedure.mutation(async () => {
    return await AIContinuousAnalysisInitializer.runNow();
  }),

  /**
   * Obter histórico
   */
  getHistory: publicProcedure.query(async () => {
    return AIContinuousAnalysisInitializer.getAnalysisHistory();
  }),

  /**
   * Obter recomendações
   */
  getRecommendations: publicProcedure.query(async () => {
    return await AIContinuousAnalysisInitializer.getLatestRecommendations();
  }),

  /**
   * Detectar anomalias
   */
  detectAnomalies: publicProcedure.query(async () => {
    return await AIContinuousAnalysisInitializer.detectAnomalies();
  }),
});
