import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { AICommandService } from '../services/aiCommandService';
import { CodeAnalysisService } from '../services/codeAnalysisService';
import { ImprovementProposalService } from '../services/improvementProposalService';

/**
 * Router de comandos para IA executar modificações no aplicativo
 */
export const aiCommandRouter = router({
  /**
   * Criar novo arquivo
   */
  createFile: publicProcedure
    .input(
      z.object({
        filePath: z.string(),
        content: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await AICommandService.createFile(input.filePath, input.content);
    }),

  /**
   * Modificar arquivo existente
   */
  modifyFile: publicProcedure
    .input(
      z.object({
        filePath: z.string(),
        modifications: z.array(
          z.object({
            find: z.string(),
            replace: z.string(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      return await AICommandService.modifyFile(input.filePath, input.modifications);
    }),

  /**
   * Deletar arquivo
   */
  deleteFile: publicProcedure
    .input(z.object({ filePath: z.string() }))
    .mutation(async ({ input }) => {
      return await AICommandService.deleteFile(input.filePath);
    }),

  /**
   * Ler arquivo
   */
  readFile: publicProcedure
    .input(z.object({ filePath: z.string() }))
    .query(async ({ input }) => {
      return await AICommandService.readFile(input.filePath);
    }),

  /**
   * Listar arquivos em diretório
   */
  listFiles: publicProcedure
    .input(z.object({ dirPath: z.string() }))
    .query(async ({ input }) => {
      return await AICommandService.listFiles(input.dirPath);
    }),

  /**
   * Gerar componente React
   */
  generateComponent: publicProcedure
    .input(
      z.object({
        componentName: z.string(),
        description: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await AICommandService.generateComponent(input.componentName, input.description);
    }),

  /**
   * Criar novo serviço
   */
  createService: publicProcedure
    .input(
      z.object({
        serviceName: z.string(),
        description: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await AICommandService.createService(input.serviceName, input.description);
    }),

  /**
   * Criar novo router tRPC
   */
  createRouter: publicProcedure
    .input(
      z.object({
        routerName: z.string(),
        description: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await AICommandService.createRouter(input.routerName, input.description);
    }),

  /**
   * Analisar código
   */
  analyzeCode: publicProcedure
    .input(
      z.object({
        filePath: z.string(),
        code: z.string(),
      })
    )
    .query(async ({ input }) => {
      return await CodeAnalysisService.analyzeCode(input.filePath, input.code);
    }),

  /**
   * Gerar sugestão de refatoração
   */
  generateRefactoring: publicProcedure
    .input(
      z.object({
        filePath: z.string(),
        code: z.string(),
      })
    )
    .query(async ({ input }) => {
      return await CodeAnalysisService.generateRefactoringSuggestion(input.filePath, input.code);
    }),

  /**
   * Gerar testes
   */
  generateTests: publicProcedure
    .input(
      z.object({
        filePath: z.string(),
        code: z.string(),
      })
    )
    .query(async ({ input }) => {
      return await CodeAnalysisService.generateTests(input.filePath, input.code);
    }),

  /**
   * Analisar performance
   */
  analyzePerformance: publicProcedure
    .input(
      z.object({
        serviceName: z.string(),
        code: z.string(),
      })
    )
    .query(async ({ input }) => {
      return await CodeAnalysisService.analyzePerformance(input.serviceName, input.code);
    }),

  /**
   * Analisar segurança
   */
  analyzeSecurity: publicProcedure
    .input(
      z.object({
        filePath: z.string(),
        code: z.string(),
      })
    )
    .query(async ({ input }) => {
      return await CodeAnalysisService.analyzeSecurity(input.filePath, input.code);
    }),

  /**
   * Sugerir nova funcionalidade
   */
  suggestFeature: publicProcedure
    .input(
      z.object({
        appDescription: z.string(),
        currentCode: z.string(),
      })
    )
    .query(async ({ input }) => {
      return await CodeAnalysisService.suggestNewFeature(input.appDescription, input.currentCode);
    }),

  /**
   * Gerar propostas de melhoria
   */
  generateProposals: publicProcedure
    .input(z.object({ appDescription: z.string() }))
    .query(async ({ input }) => {
      return await ImprovementProposalService.analyzeAndGenerateProposals(input.appDescription);
    }),

  /**
   * Obter propostas pendentes
   */
  getPendingProposals: publicProcedure.query(async () => {
    return await ImprovementProposalService.getPendingProposals();
  }),

  /**
   * Aprovar proposta
   */
  approveProposal: publicProcedure
    .input(z.object({ proposalId: z.string() }))
    .mutation(async ({ input }) => {
      return await ImprovementProposalService.approveProposal(input.proposalId);
    }),

  /**
   * Rejeitar proposta
   */
  rejectProposal: publicProcedure
    .input(
      z.object({
        proposalId: z.string(),
        reason: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await ImprovementProposalService.rejectProposal(input.proposalId, input.reason);
    }),

  /**
   * Aplicar proposta
   */
  applyProposal: publicProcedure
    .input(z.object({ proposalId: z.string() }))
    .mutation(async ({ input }) => {
      return await ImprovementProposalService.applyProposal(input.proposalId);
    }),

  /**
   * Obter histórico de propostas
   */
  getProposalHistory: publicProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return await ImprovementProposalService.getProposalHistory(input.limit);
    }),

  /**
   * Obter relatório de melhorias
   */
  getImprovementReport: publicProcedure.query(async () => {
    return await ImprovementProposalService.getImprovementReport();
  }),
});
