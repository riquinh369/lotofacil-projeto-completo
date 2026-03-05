import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { AIMemoryService } from '../services/aiMemoryService';

/**
 * Router para acessar memória do Cérebro IA
 */
export const aiMemoryRouter = router({
  /**
   * Obter histórico de conversas do usuário
   */
  getConversationHistory: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      return AIMemoryService.getUserConversationHistory(ctx.user.id, input.limit);
    }),

  /**
   * Obter mensagens de uma conversa específica
   */
  getConversationMessages: protectedProcedure
    .input(z.object({ conversationId: z.string() }))
    .query(async ({ ctx, input }) => {
      return AIMemoryService.getConversationMessages(input.conversationId);
    }),

  /**
   * Obter contexto de memória para o prompt da IA
   */
  getMemoryContext: protectedProcedure.query(async ({ ctx }) => {
    return AIMemoryService.getMemoryContext(ctx.user.id);
  }),

  /**
   * Extrair padrões de comportamento do usuário
   */
  getUserPatterns: protectedProcedure.query(async ({ ctx }) => {
    return AIMemoryService.extractUserPatterns(ctx.user.id);
  }),

  /**
   * Obter insights de conversas anteriores
   */
  getConversationInsights: protectedProcedure.query(async ({ ctx }) => {
    return AIMemoryService.getConversationInsights(ctx.user.id);
  }),

  /**
   * Obter feedback anterior sobre um tópico
   */
  getPreviousFeedback: protectedProcedure
    .input(z.object({ topic: z.string() }))
    .query(async ({ ctx, input }) => {
      return AIMemoryService.getPreviousFeedback(ctx.user.id, input.topic);
    }),

  /**
   * Gerar prompt com contexto de memória
   */
  generateMemoryAugmentedPrompt: protectedProcedure
    .input(z.object({ basePrompt: z.string() }))
    .query(async ({ ctx, input }) => {
      return AIMemoryService.generateMemoryAugmentedPrompt(ctx.user.id, input.basePrompt);
    }),

  /**
   * Limpar contexto antigo
   */
  cleanOldContext: protectedProcedure
    .input(z.object({ daysOld: z.number().optional() }))
    .mutation(async ({ ctx, input }) => {
      const cleaned = await AIMemoryService.cleanOldContext(ctx.user.id, input.daysOld);
      return { status: 'cleaned', count: cleaned };
    }),

  /**
   * Registrar aprendizado da IA
   */
  recordLearning: protectedProcedure
    .input(
      z.object({
        conversationId: z.string(),
        topic: z.string(),
        learning: z.string(),
        confidence: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await AIMemoryService.recordLearning(
        ctx.user.id,
        input.conversationId,
        input.topic,
        input.learning,
        input.confidence
      );
      return { status: 'recorded' };
    }),
});
