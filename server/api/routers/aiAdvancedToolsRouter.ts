import { publicProcedure, router } from '../../_core/trpc';
import { AIShellExecutorService } from '../../services/aiShellExecutorService';
import { AIDatabaseAccessService } from '../../services/aiDatabaseAccessService';
import { AIS3UploaderService } from '../../services/aiS3UploaderService';
import { AIDeploymentManagerService, DeploymentConfig } from '../../services/aiDeploymentManagerService';
import { AISkillCreatorService, SkillDefinition } from '../../services/aiSkillCreatorService';
import { z } from 'zod';

export const aiAdvancedToolsRouter = router({
  // Shell Executor
  executeCommand: publicProcedure
    .input(z.object({ command: z.string() }))
    .query(async ({ input }: any) => {
      return AIShellExecutorService.executeCommand(input.command);
    }),

  getCommandHistory: publicProcedure.query(async () => {
    return AIShellExecutorService.getExecutionLog();
  }),

  getCommandStatistics: publicProcedure.query(async () => {
    return AIShellExecutorService.getStatistics();
  }),

  // Database Access
  executeSQL: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }: any) => {
      return AIDatabaseAccessService.executeCustom(input.query);
    }),

  executeSelect: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }: any) => {
      return AIDatabaseAccessService.executeSelect(input.query);
    }),

  insertData: publicProcedure
    .input(z.object({
      table: z.string(),
      data: z.record(z.string(), z.any())
    }))
    .mutation(async ({ input }: any) => {
      return AIDatabaseAccessService.executeInsert(input.table, input.data as Record<string, any>);
    }),

  updateData: publicProcedure
    .input(z.object({
      table: z.string(),
      data: z.record(z.string(), z.any()),
      whereClause: z.string()
    }))
    .mutation(async ({ input }: any) => {
      return AIDatabaseAccessService.executeUpdate(input.table, input.data as Record<string, any>, input.whereClause);
    }),

  deleteData: publicProcedure
    .input(z.object({
      table: z.string(),
      whereClause: z.string()
    }))
    .mutation(async ({ input }: any) => {
      return AIDatabaseAccessService.executeDelete(input.table, input.whereClause);
    }),

  getDatabaseSchema: publicProcedure.query(async () => {
    return AIDatabaseAccessService.getQueryLog();
  }),

  // S3 Uploader
  uploadFile: publicProcedure
    .input(z.object({
      key: z.string(),
      data: z.string(),
      contentType: z.string().optional()
    }))
    .mutation(async ({ input }: any) => {
      return AIS3UploaderService.uploadFile(
        input.key,
        input.data as Buffer | Uint8Array | string,
        input.contentType || 'application/octet-stream'
      );
    }),

  uploadJSON: publicProcedure
    .input(z.object({
      key: z.string(),
      data: z.record(z.string(), z.any())
    }))
    .mutation(async ({ input }: any) => {
      return AIS3UploaderService.uploadJSON(input.key, input.data);
    }),

  uploadText: publicProcedure
    .input(z.object({
      key: z.string(),
      text: z.string()
    }))
    .mutation(async ({ input }: any) => {
      return AIS3UploaderService.uploadText(input.key, input.text);
    }),

  getPublicUrl: publicProcedure
    .input(z.object({ key: z.string() }))
    .query(async ({ input }: any) => {
      const url = await AIS3UploaderService.getPublicUrl(input.key);
      return { url };
    }),

  getUploadStatistics: publicProcedure.query(async () => {
    return AIS3UploaderService.getStatistics();
  }),

  // Deployment Manager
  startDeployment: publicProcedure
    .input(z.object({
      environment: z.enum(['development', 'staging', 'production']),
      branch: z.string(),
      buildCommand: z.string(),
      deployCommand: z.string(),
      healthCheckUrl: z.string().optional(),
      rollbackOnFailure: z.boolean().optional()
    }))
    .mutation(async ({ input }: any) => {
      const config: DeploymentConfig = {
        environment: input.environment,
        branch: input.branch,
        buildCommand: input.buildCommand,
        deployCommand: input.deployCommand,
        healthCheckUrl: input.healthCheckUrl,
        rollbackOnFailure: input.rollbackOnFailure ?? true
      };
      return AIDeploymentManagerService.startDeployment(config);
    }),

  getCurrentDeployment: publicProcedure.query(async () => {
    return AIDeploymentManagerService.getCurrentDeployment();
  }),

  getDeploymentHistory: publicProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }: any) => {
      return AIDeploymentManagerService.getDeploymentHistory(input.limit);
    }),

  getDeploymentStatistics: publicProcedure.query(async () => {
    return AIDeploymentManagerService.getStatistics();
  }),

  rollback: publicProcedure
    .input(z.object({ version: z.string() }))
    .mutation(async ({ input }: any) => {
      return AIDeploymentManagerService.rollback(input.version);
    }),

  // Skill Creator
  createSkill: publicProcedure
    .input(z.object({
      metadata: z.object({
        name: z.string(),
        description: z.string(),
        version: z.string(),
        author: z.string(),
        tags: z.array(z.string()),
        dependencies: z.array(z.string()).optional(),
        requiredCapabilities: z.array(z.string()).optional()
      }),
      files: z.array(z.object({
        path: z.string(),
        content: z.string(),
        description: z.string().optional()
      })),
      instructions: z.string().optional()
    }))
    .mutation(async ({ input }: any) => {
      const definition: SkillDefinition = {
        metadata: input.metadata,
        files: input.files,
        instructions: input.instructions
      };
      return AISkillCreatorService.createSkill(definition);
    }),

  deleteSkill: publicProcedure
    .input(z.object({ skillName: z.string() }))
    .mutation(async ({ input }: any) => {
      return AISkillCreatorService.deleteSkill(input.skillName);
    }),

  listSkills: publicProcedure.query(async () => {
    return AISkillCreatorService.listSkills();
  }),

  getSkill: publicProcedure
    .input(z.object({ skillName: z.string() }))
    .query(async ({ input }: any) => {
      return AISkillCreatorService.getSkill(input.skillName);
    }),

  getSkillStatistics: publicProcedure.query(async () => {
    return AISkillCreatorService.getStatistics();
  })
});
