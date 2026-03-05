import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { AIKnowledgeService } from '../services/aiKnowledgeService';
import { CodeAnalysisService } from '../services/codeAnalysisService';
import { ImprovementProposalService } from '../services/improvementProposalService';
import { AIApprovalService } from '../services/aiApprovalService';
import { AICommandService } from '../services/aiCommandService';
import { invokeLLM } from '../_core/llm';

/**
 * Router de auto-improvement integrado ao chat da IA
 * Permite que a IA proponha e aplique melhorias autonomamente
 */
export const aiAutoImprovementRouter = router({
  /**
   * Analisar aplicativo e gerar propostas de melhoria
   */
  analyzeAndPropose: publicProcedure
    .input(z.object({ appDescription: z.string().optional() }))
    .query(async ({ input }) => {
      try {
        const appDescription =
          input.appDescription || 'Aplicativo Lotofácil com análise de padrões e estratégias';

        // Gerar propostas
        const proposals = await ImprovementProposalService.analyzeAndGenerateProposals(
          appDescription
        );

        // Criar solicitações de aprovação para cada proposta
        const requests = await Promise.all(
          proposals.proposals.map((p: any) =>
            AIApprovalService.createApprovalRequest({
              proposalId: p.id,
              type: p.type,
              title: p.title,
              description: p.description,
              changes: {},
              reasoning: p.reasoning,
              impact: p.estimatedImpact,
            })
          )
        );

        return {
          timestamp: new Date().toISOString(),
          totalProposals: proposals.totalProposals,
          proposals: proposals.proposals,
          approvalRequests: requests,
        };
      } catch (error) {
        console.error('Erro ao analisar e propor:', error);
        throw error;
      }
    }),

  /**
   * Obter recomendações de melhoria baseado em análise
   */
  getImprovementRecommendations: publicProcedure.query(async () => {
    try {
      const status = await AIKnowledgeService.getApplicationStatus();
      const recommendations = await AIKnowledgeService.generateRecommendations();

      // Converter recomendações em propostas de melhoria
      const proposals = recommendations.recommendations.map((rec: any) => ({
        type: rec.type,
        title: rec.title,
        description: rec.reason,
        priority: rec.priority,
        confidence: rec.confidence,
      }));

      return {
        timestamp: new Date().toISOString(),
        recommendations: proposals,
      };
    } catch (error) {
      console.error('Erro ao obter recomendações:', error);
      throw error;
    }
  }),

  /**
   * Propor melhoria específica
   */
  proposeImprovement: publicProcedure
    .input(
      z.object({
        type: z.string(),
        title: z.string(),
        description: z.string(),
        reasoning: z.string(),
        impact: z.enum(['low', 'medium', 'high']),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Criar proposta
        const proposal = await ImprovementProposalService.createProposal({
          type: input.type as any,
          title: input.title,
          description: input.description,
          reasoning: input.reasoning,
          estimatedImpact: input.impact,
          estimatedEffort: 'medium',
          priority: input.impact,
        });

        // Criar solicitação de aprovação
        const approvalRequest = await AIApprovalService.createApprovalRequest({
          proposalId: proposal.id,
          type: input.type,
          title: input.title,
          description: input.description,
          changes: {},
          reasoning: input.reasoning,
          impact: input.impact,
        });

        return {
          proposal,
          approvalRequest,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('Erro ao propor melhoria:', error);
        throw error;
      }
    }),

  /**
   * Executar melhoria aprovada
   */
  executeApprovedImprovement: publicProcedure
    .input(z.object({ requestId: z.string() }))
    .mutation(async ({ input }) => {
      try {
        // Obter detalhes da solicitação
        const request = await AIApprovalService.getRequestDetails(input.requestId);

        if (request.request.status !== 'approved') {
          throw new Error('Solicitação não foi aprovada');
        }

        // Aplicar mudanças
        const applied = await AIApprovalService.applyApprovedChanges(input.requestId);

        // Gerar relatório de execução
        const report = {
          requestId: input.requestId,
          title: request.request.title,
          status: 'executed',
          executedAt: new Date().toISOString(),
          message: `Melhoria "${request.request.title}" foi aplicada com sucesso`,
        };

        return report;
      } catch (error) {
        console.error('Erro ao executar melhoria:', error);
        throw error;
      }
    }),

  /**
   * Obter status de melhorias
   */
  getImprovementStatus: publicProcedure.query(async () => {
    try {
      const stats = await AIApprovalService.getApprovalStats();
      const pending = await AIApprovalService.getPendingRequests();
      const history = await AIApprovalService.getChangeHistory(10);

      return {
        timestamp: new Date().toISOString(),
        stats,
        pending: pending.requests,
        recentHistory: history.history,
      };
    } catch (error) {
      console.error('Erro ao obter status:', error);
      throw error;
    }
  }),

  /**
   * Gerar sugestão de IA para melhoria específica
   */
  generateAISuggestion: publicProcedure
    .input(
      z.object({
        area: z.string(),
        currentState: z.string(),
      })
    )
    .query(async ({ input }) => {
      try {
        const response = await invokeLLM({
          messages: [
            {
              role: 'system',
              content: `Você é um especialista em otimização de aplicativos. Analise a área e estado atual, e sugira melhorias específicas e implementáveis.`,
            },
            {
              role: 'user',
              content: `Área: ${input.area}\nEstado atual: ${input.currentState}`,
            },
          ],
        });

        const suggestion =
          typeof response.choices[0].message.content === 'string'
            ? response.choices[0].message.content
            : '';

        return {
          timestamp: new Date().toISOString(),
          area: input.area,
          suggestion,
        };
      } catch (error) {
        console.error('Erro ao gerar sugestão:', error);
        throw error;
      }
    }),

  /**
   * Obter histórico completo de melhorias
   */
  getImprovementHistory: publicProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      try {
        const history = await AIApprovalService.getChangeHistory(input.limit);
        return history;
      } catch (error) {
        console.error('Erro ao obter histórico:', error);
        throw error;
      }
    }),

  /**
   * Obter relatório de melhorias aplicadas
   */
  getImprovementReport: publicProcedure.query(async () => {
    try {
      const stats = await AIApprovalService.getApprovalStats();
      const history = await AIApprovalService.getChangeHistory(100);

      const applied = history.history.filter((h: any) => h.action === 'applied');
      const reverted = history.history.filter((h: any) => h.action === 'reverted');

      return {
        timestamp: new Date().toISOString(),
        summary: {
          totalApproved: stats.stats.approved,
          totalApplied: stats.stats.applied,
          totalReverted: stats.stats.reverted,
          approvalRate: stats.approvalRate,
          successRate: stats.successRate,
        },
        appliedImprovements: applied,
        revertedImprovements: reverted,
      };
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      throw error;
    }
  }),

  /**
   * Ativar modo de auto-improvement contínuo
   */
  enableContinuousImprovement: publicProcedure.mutation(async () => {
    try {
      return {
        timestamp: new Date().toISOString(),
        status: 'enabled',
        message: 'Modo de auto-improvement contínuo ativado',
        features: [
          'Análise automática de código',
          'Detecção de oportunidades de melhoria',
          'Propostas automáticas',
          'Aplicação de melhorias aprovadas',
          'Monitoramento de performance',
        ],
      };
    } catch (error) {
      console.error('Erro ao ativar auto-improvement:', error);
      throw error;
    }
  }),

  /**
   * Desativar modo de auto-improvement contínuo
   */
  disableContinuousImprovement: publicProcedure.mutation(async () => {
    try {
      return {
        timestamp: new Date().toISOString(),
        status: 'disabled',
        message: 'Modo de auto-improvement contínuo desativado',
      };
    } catch (error) {
      console.error('Erro ao desativar auto-improvement:', error);
      throw error;
    }
  }),
});
