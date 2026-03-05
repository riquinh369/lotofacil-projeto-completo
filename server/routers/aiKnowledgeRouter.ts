import { router, publicProcedure } from '../_core/trpc';
import { AIKnowledgeService } from '../services/aiKnowledgeService';

/**
 * Router de conhecimento para IA acessar dados do aplicativo
 * Fornece endpoints para IA consultar informações completas
 */
export const aiKnowledgeRouter = router({
  /**
   * Obter todas as estratégias com metadados
   */
  getStrategies: publicProcedure.query(async () => {
    try {
      return await AIKnowledgeService.getStrategiesKnowledge();
    } catch (error) {
      console.error('Erro em getStrategies:', error);
      throw error;
    }
  }),

  /**
   * Obter histórico de sorteios recentes
   */
  getRecentDraws: publicProcedure.query(async () => {
    try {
      return await AIKnowledgeService.getRecentDraws(50);
    } catch (error) {
      console.error('Erro em getRecentDraws:', error);
      throw error;
    }
  }),

  /**
   * Obter análise de frequência completa
   */
  getFrequencyAnalysis: publicProcedure.query(async () => {
    try {
      return await AIKnowledgeService.getFrequencyAnalysis();
    } catch (error) {
      console.error('Erro em getFrequencyAnalysis:', error);
      throw error;
    }
  }),

  /**
   * Obter análise de padrões
   */
  getPatternsAnalysis: publicProcedure.query(async () => {
    try {
      return await AIKnowledgeService.getPatternsAnalysis();
    } catch (error) {
      console.error('Erro em getPatternsAnalysis:', error);
      throw error;
    }
  }),

  /**
   * Obter métricas do aplicativo
   */
  getMetrics: publicProcedure.query(async () => {
    try {
      return await AIKnowledgeService.getApplicationMetrics();
    } catch (error) {
      console.error('Erro em getMetrics:', error);
      throw error;
    }
  }),

  /**
   * Obter status completo do aplicativo
   */
  getApplicationStatus: publicProcedure.query(async () => {
    try {
      return await AIKnowledgeService.getApplicationStatus();
    } catch (error) {
      console.error('Erro em getApplicationStatus:', error);
      throw error;
    }
  }),

  /**
   * Gerar recomendações baseado em análise
   */
  getRecommendations: publicProcedure.query(async () => {
    try {
      return await AIKnowledgeService.generateRecommendations();
    } catch (error) {
      console.error('Erro em getRecommendations:', error);
      throw error;
    }
  }),

  /**
   * Obter contexto completo para chat da IA
   */
  getChatContext: publicProcedure.query(async () => {
    try {
      return await AIKnowledgeService.getChatContext();
    } catch (error) {
      console.error('Erro em getChatContext:', error);
      throw error;
    }
  }),
});
