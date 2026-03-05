import { publicProcedure, router } from '../_core/trpc';
import { AdvancedFrequencyService } from '../services/advancedFrequencyService';
import { PatternDetectionService } from '../services/patternDetectionService';
import { z } from 'zod';

/**
 * Router de análise avançada de Lotofácil
 * Expõe funcionalidades de frequência e detecção de padrões
 */
export const analysisRouter = router({
  // ===== Análise de Frequência =====
  
  frequency: router({
    /**
     * Obter frequência detalhada de números em diferentes períodos
     */
    detailed: publicProcedure
      .input(z.object({
        periods: z.array(z.number()).optional(),
      }).optional())
      .query(async ({ input }) => {
        try {
          const periods = input?.periods || [10, 50, 100, 500];
          return await AdvancedFrequencyService.getDetailedFrequency(periods);
        } catch (error) {
          console.error('Erro ao obter frequência detalhada:', error);
          throw error;
        }
      }),

    /**
     * Obter frequência por posição (1-15)
     */
    byPosition: publicProcedure.query(async () => {
      try {
        return await AdvancedFrequencyService.getFrequencyByPosition();
      } catch (error) {
        console.error('Erro ao obter frequência por posição:', error);
        throw error;
      }
    }),

    /**
     * Obter números quentes e frios
     */
    hotAndCold: publicProcedure
      .input(z.object({
        periodDays: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        try {
          const periodDays = input?.periodDays || 30;
          return await AdvancedFrequencyService.getHotAndColdNumbers(periodDays);
        } catch (error) {
          console.error('Erro ao obter números quentes/frios:', error);
          throw error;
        }
      }),


  }),

  // ===== Detecção de Padrões =====

  patterns: router({
    /**
     * Detectar padrões de repetição entre sorteios consecutivos
     */
    repetition: publicProcedure.query(async () => {
      try {
        return await PatternDetectionService.getRepetitionPatterns();
      } catch (error) {
        console.error('Erro ao detectar padrões de repetição:', error);
        throw error;
      }
    }),

    /**
     * Analisar distribuição de pares e ímpares
     */
    evenOdd: publicProcedure.query(async () => {
      try {
        return await PatternDetectionService.getEvenOddPatterns();
      } catch (error) {
        console.error('Erro ao analisar padrões pares/ímpares:', error);
        throw error;
      }
    }),

    /**
     * Analisar padrões de soma
     */
    sum: publicProcedure.query(async () => {
      try {
        return await PatternDetectionService.getSumPatterns();
      } catch (error) {
        console.error('Erro ao analisar padrões de soma:', error);
        throw error;
      }
    }),

    /**
     * Analisar padrões de linhas e colunas
     */
    lineColumn: publicProcedure.query(async () => {
      try {
        return await PatternDetectionService.getLineColumnPatterns();
      } catch (error) {
        console.error('Erro ao analisar padrões de linhas/colunas:', error);
        throw error;
      }
    }),

    /**
     * Detectar ciclos de números
     */
    cycles: publicProcedure.query(async () => {
      try {
        return await PatternDetectionService.getCyclePatterns();
      } catch (error) {
        console.error('Erro ao detectar ciclos:', error);
        throw error;
      }
    }),
  }),

  // ===== Análise Combinada =====

  /**
   * Obter análise completa combinando frequência e padrões
   */
  complete: publicProcedure.query(async () => {
    try {
      const [frequency, repetition, evenOdd, sum, lineColumn, cycles] = await Promise.all([
        AdvancedFrequencyService.getDetailedFrequency([50, 100]),
        PatternDetectionService.getRepetitionPatterns(),
        PatternDetectionService.getEvenOddPatterns(),
        PatternDetectionService.getSumPatterns(),
        PatternDetectionService.getLineColumnPatterns(),
        PatternDetectionService.getCyclePatterns(),
      ]);

      return {
        frequency,
        patterns: {
          repetition,
          evenOdd,
          sum,
          lineColumn,
          cycles,
        },
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('Erro ao obter análise completa:', error);
      throw error;
    }
  }),
});
