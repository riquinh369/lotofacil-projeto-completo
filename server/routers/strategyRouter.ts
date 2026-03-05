import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { StrategyMetadataService } from '../services/strategyMetadataService';

export const strategyRouter = router({
  /**
   * Obter metadados de uma estratégia específica
   */
  getMetadata: publicProcedure
    .input(z.object({ strategyId: z.number() }))
    .query(async ({ input }) => {
      try {
        return await StrategyMetadataService.getStrategyMetadata(input.strategyId);
      } catch (error) {
        console.error('Erro ao obter metadados da estratégia:', error);
        throw error;
      }
    }),

  /**
   * Obter todas as estratégias com metadados
   */
  getAllWithMetadata: publicProcedure.query(async () => {
    try {
      return await StrategyMetadataService.getAllStrategiesWithMetadata();
    } catch (error) {
      console.error('Erro ao obter estratégias com metadados:', error);
      throw error;
    }
  }),

  /**
   * Obter mapeamento de estratégia do app com IA
   */
  getAIMapping: publicProcedure
    .input(z.object({ strategyId: z.number() }))
    .query(async ({ input }) => {
      try {
        return await StrategyMetadataService.getAIStrategyMapping(input.strategyId);
      } catch (error) {
        console.error('Erro ao obter mapeamento de IA:', error);
        throw error;
      }
    }),

  /**
   * Gerar feedback da IA sobre números gerados
   */
  generateFeedback: publicProcedure
    .input(
      z.object({
        strategyId: z.number(),
        generatedNumbers: z.array(z.number()),
        stats: z.object({
          evenCount: z.number(),
          oddCount: z.number(),
          primeCount: z.number(),
          frameCount: z.number(),
          sum: z.number(),
        }),
      })
    )
    .query(async ({ input }) => {
      try {
        return await StrategyMetadataService.generateAIFeedback(
          input.strategyId,
          input.generatedNumbers,
          input.stats
        );
      } catch (error) {
        console.error('Erro ao gerar feedback da IA:', error);
        throw error;
      }
    }),

  /**
   * Atualizar metadados de uma estratégia (admin only)
   */
  updateMetadata: publicProcedure
    .input(
      z.object({
        strategyId: z.number(),
        mainFocus: z.string().optional(),
        mainParameters: z.array(z.string()).optional(),
        objective: z.string().optional(),
        aiStrategyMapping: z.string().optional(),
        aiConfidence: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { strategyId, ...metadata } = input;
        return await StrategyMetadataService.updateStrategyMetadata(strategyId, metadata);
      } catch (error) {
        console.error('Erro ao atualizar metadados:', error);
        throw error;
      }
    }),
});
