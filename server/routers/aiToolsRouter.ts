import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { AISearchService } from '../services/aiSearchService';
import { AIDeepAnalysisService } from '../services/aiDeepAnalysisService';

/**
 * Router de ferramentas para o Cérebro IA
 * Fornece acesso a pesquisa, análise e execução de código
 */
export const aiToolsRouter = router({
  /**
   * Pesquisar sorteios recentes
   */
  searchRecentDraws: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return AISearchService.searchRecentDraws(input.limit);
    }),

  /**
   * Pesquisar números mais frequentes
   */
  searchMostFrequent: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return AISearchService.searchMostFrequentNumbers(input.limit);
    }),

  /**
   * Pesquisar números menos frequentes
   */
  searchLeastFrequent: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return AISearchService.searchLeastFrequentNumbers(input.limit);
    }),

  /**
   * Pesquisar padrões de números
   */
  searchPatterns: protectedProcedure.query(async () => {
    return AISearchService.searchNumberPatterns();
  }),

  /**
   * Pesquisar estatísticas gerais
   */
  searchStatistics: protectedProcedure.query(async () => {
    return AISearchService.searchGeneralStatistics();
  }),

  /**
   * Pesquisar por número específico
   */
  searchByNumber: protectedProcedure
    .input(z.object({ number: z.number() }))
    .query(async ({ input }) => {
      return AISearchService.searchByNumber(input.number);
    }),

  /**
   * Gerar relatório de pesquisa
   */
  generateSearchReport: protectedProcedure.query(async () => {
    return AISearchService.generateSearchReport();
  }),

  /**
   * Analisar números
   */
  analyzeNumbers: protectedProcedure
    .input(z.object({ numbers: z.array(z.number()) }))
    .query(async ({ input }) => {
      return AIDeepAnalysisService.analyzeNumbers(input.numbers);
    }),

  /**
   * Analisar tendências
   */
  analyzeTrends: protectedProcedure.query(async () => {
    return AIDeepAnalysisService.analyzeTrends();
  }),

  /**
   * Analisar probabilidade
   */
  analyzeProbability: protectedProcedure
    .input(z.object({ numbers: z.array(z.number()) }))
    .query(async ({ input }) => {
      return AIDeepAnalysisService.analyzeProbability(input.numbers);
    }),

  /**
   * Comparar estratégias
   */
  compareStrategies: protectedProcedure
    .input(
      z.object({
        strategies: z.array(
          z.object({
            name: z.string(),
            numbers: z.array(z.number()),
          })
        ),
      })
    )
    .query(async ({ input }) => {
      return AIDeepAnalysisService.compareStrategies(input.strategies);
    }),

  /**
   * Analisar risco
   */
  analyzeRisk: protectedProcedure
    .input(z.object({ numbers: z.array(z.number()) }))
    .query(async ({ input }) => {
      return AIDeepAnalysisService.analyzeRisk(input.numbers);
    }),

  /**
   * Gerar insight personalizado
   */
  generatePersonalizedInsight: protectedProcedure
    .input(z.object({ preferences: z.record(z.string(), z.any()).optional() }))
    .query(async ({ input }) => {
      return AIDeepAnalysisService.generatePersonalizedInsight(input.preferences || {});
    }),

  /**
   * Análise completa
   */
  completeAnalysis: protectedProcedure
    .input(z.object({ numbers: z.array(z.number()) }))
    .query(async ({ input }) => {
      const [analysis, probability, risk] = await Promise.all([
        AIDeepAnalysisService.analyzeNumbers(input.numbers),
        AIDeepAnalysisService.analyzeProbability(input.numbers),
        AIDeepAnalysisService.analyzeRisk(input.numbers),
      ]);

      const probScore = parseFloat(probability.probabilityScore);
      const riskScore = parseFloat(risk.riskScore);

      return {
        numbers: input.numbers,
        analysis,
        probability,
        risk,
        recommendation:
          probScore > 0.5 && riskScore < 0.5
            ? 'Estratégia recomendada'
            : 'Considere ajustar os números',
      };
    }),
});
