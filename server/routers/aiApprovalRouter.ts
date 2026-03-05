import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { AIApprovalService } from '../services/aiApprovalService';

/**
 * Router de approval system para gerenciar aprovações de mudanças da IA
 */
export const aiApprovalRouter = router({
  /**
   * Criar solicitação de aprovação
   */
  createRequest: publicProcedure
    .input(
      z.object({
        proposalId: z.string(),
        type: z.string(),
        title: z.string(),
        description: z.string(),
        changes: z.any(),
        reasoning: z.string(),
        impact: z.enum(['low', 'medium', 'high']),
      })
    )
    .mutation(async ({ input }) => {
      return await AIApprovalService.createApprovalRequest(input);
    }),

  /**
   * Obter solicitações pendentes
   */
  getPendingRequests: publicProcedure.query(async () => {
    return await AIApprovalService.getPendingRequests();
  }),

  /**
   * Aprovar solicitação
   */
  approveRequest: publicProcedure
    .input(z.object({ requestId: z.string(), approvedBy: z.string().optional() }))
    .mutation(async ({ input }) => {
      return await AIApprovalService.approveRequest(input.requestId, input.approvedBy);
    }),

  /**
   * Rejeitar solicitação
   */
  rejectRequest: publicProcedure
    .input(
      z.object({
        requestId: z.string(),
        reason: z.string(),
        rejectedBy: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return await AIApprovalService.rejectRequest(
        input.requestId,
        input.reason,
        input.rejectedBy
      );
    }),

  /**
   * Aplicar mudanças aprovadas
   */
  applyChanges: publicProcedure
    .input(z.object({ requestId: z.string() }))
    .mutation(async ({ input }) => {
      return await AIApprovalService.applyApprovedChanges(input.requestId);
    }),

  /**
   * Reverter mudanças
   */
  revertChanges: publicProcedure
    .input(
      z.object({
        requestId: z.string(),
        reason: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await AIApprovalService.revertChanges(input.requestId, input.reason);
    }),

  /**
   * Obter histórico de mudanças
   */
  getHistory: publicProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return await AIApprovalService.getChangeHistory(input.limit);
    }),

  /**
   * Obter estatísticas
   */
  getStats: publicProcedure.query(async () => {
    return await AIApprovalService.getApprovalStats();
  }),

  /**
   * Obter detalhes de solicitação
   */
  getRequestDetails: publicProcedure
    .input(z.object({ requestId: z.string() }))
    .query(async ({ input }) => {
      return await AIApprovalService.getRequestDetails(input.requestId);
    }),

  /**
   * Listar solicitações com filtro
   */
  listRequests: publicProcedure
    .input(
      z.object({
        status: z.string().optional(),
        type: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      return await AIApprovalService.listRequests({
        status: input.status,
        type: input.type,
      });
    }),
});
