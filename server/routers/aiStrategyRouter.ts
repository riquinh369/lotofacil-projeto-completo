import { router, publicProcedure } from '../_core/trpc';
import { AIOptimizedStrategyService } from '../services/aiOptimizedStrategyService';

export const aiStrategyRouter = router({
  /**
   * Gerar estratégia otimizada pela IA
   */
  generateOptimized: publicProcedure.query(async () => {
    try {
      return await AIOptimizedStrategyService.generateOptimizedStrategy();
    } catch (error) {
      console.error('Erro ao gerar estratégia otimizada:', error);
      throw error;
    }
  }),

  /**
   * Obter recomendação de qual estratégia pré-definida usar
   */
  getRecommendation: publicProcedure.query(async () => {
    try {
      return await AIOptimizedStrategyService.getStrategyRecommendation();
    } catch (error) {
      console.error('Erro ao obter recomendação:', error);
      throw error;
    }
  }),
});
