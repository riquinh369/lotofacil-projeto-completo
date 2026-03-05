import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getAllStrategies,
  getAllDraws,
  insertGeneratedGame,
  getUserGeneratedGames,
  insertStrategySimulation,
  getUserPreferences,
  upsertUserPreferences,
  getOrCreateNumberFrequency,
} from "./db";
import { analyzeNumberFrequency, calculateCombinedScore, simulateStrategy } from "./services/analysisService";
import {
  generateHybridStrategy,
  generateIntermediateStrategy,
  generateCompleteStrategy,
  generateExtraStrategy,
  calculateGameStats,
} from "./services/gameGeneratorService";
import {
  discoverPatterns,
  calculateNumberCorrelations,
  analyzeCyclePhases,
  calculatePerformanceMetrics,
  executeLearningCycle,
} from "./services/machinelearningService";
import { NotificationService } from "./services/notificationService";
import { JobSchedulerService } from "./services/jobSchedulerService";
import { ExportService } from "./services/exportService";
import {
  calculateBayesianProbabilities,
  calculateMarkovChains,
  detectAnomalies,
  clusterCycles,
  ensembleVoting,
  detectSeasonality,
  predictMultiStep,
  calculateAdvancedCombinedScore,
} from "./services/advancedMLService";
import { reinforcementRouter } from "./routers/reinforcementRouter";
import { aiRouter, learningRouter } from "./routers/aiRouter";
import { caixaRouter, feedbackRouter, reportRouter } from "./routers/integrationsRouter";
import { brainChatRouter } from "./routers/brainChatRouter";
import { analyticsRouter } from "./routers/analyticsRouter";
import { analysisRouter } from "./routers/analysisRouter";
import { strategyRouter } from "./routers/strategyRouter";
import { aiStrategyRouter } from "./routers/aiStrategyRouter";
import { aiKnowledgeRouter } from "./routers/aiKnowledgeRouter";
import { aiCommandRouter } from "./routers/aiCommandRouter";
import { aiApprovalRouter } from "./routers/aiApprovalRouter";
import { aiAutoImprovementRouter } from "./routers/aiAutoImprovementRouter";
import { aiWebhookRouter } from "./routers/aiWebhookRouter";
import { aiAutomaticFeedbackRouter } from "./routers/aiAutomaticFeedbackRouter";
import { aiAnalysisControlRouter } from "./routers/aiAnalysisControlRouter";
import { aiAnomalyNotificationRouter } from "./routers/aiAnomalyNotificationRouter";
import { aiUIControlRouter } from "./routers/aiUIControlRouter";
import { aiUISyncRouter } from "./routers/aiUISyncRouter";
import { userUIPreferencesRouter } from "./routers/userUIPreferencesRouter";
import { aiMemoryRouter } from "./routers/aiMemoryRouter";
import { aiToolsRouter } from "./routers/aiToolsRouter";
import { aiAdvancedToolsRouter } from "./api/routers/aiAdvancedToolsRouter";
import { fastWebSearchRouter } from "./routers/fastWebSearchRouter";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  strategies: router({
    list: publicProcedure.query(async () => {
      return await getAllStrategies();
    }),

    simulate: publicProcedure
      .input(
        z.object({
          strategyId: z.number(),
          scores: z.record(z.string(), z.number()),
          lastNConcursos: z.number().optional().default(10),
        })
      )
      .query(async ({ input }) => {
        const draws = await getAllDraws();
        const recentDraws = draws.slice(-input.lastNConcursos);
        return { strategyId: input.strategyId, simulationResult: "pending" };
      }),
  }),

  games: router({
    generate: protectedProcedure
      .input(
        z.object({
          strategyId: z.number(),
          scores: z.record(z.string(), z.number()),
        })
      )
      .mutation(async ({ input, ctx }) => {
        let games: number[][] = [];

        switch (input.strategyId) {
          case 1:
            games = generateHybridStrategy(input.scores);
            break;
          case 2:
            games = generateIntermediateStrategy(input.scores);
            break;
          case 3:
            games = generateCompleteStrategy(input.scores);
            break;
          case 4:
            games = generateExtraStrategy(input.scores);
            break;
        }

        const stats = { totalGames: games.length, averageSum: 0, averagePairs: 0 };

        if (ctx.user) {
          for (let i = 0; i < games.length; i++) {
            const game = games[i];
            const pairCount = game.filter((n) => n % 2 === 0).length;
            const oddCount = game.filter((n) => n % 2 !== 0).length;
            const sum = game.reduce((a, b) => a + b, 0);

            await insertGeneratedGame({
              userId: ctx.user.id,
              strategyId: input.strategyId,
              gameNumber: i + 1,
              numbers: game,
              fixedNumbers: [],
              variableNumbers: [],
              pairCount,
              oddCount,
              sum,
            });
          }
        }

        return { games, stats };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) return [];
      return await getUserGeneratedGames(ctx.user.id);
    }),
  }),

  preferences: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) return null;
      return await getUserPreferences(ctx.user.id);
    }),

    update: protectedProcedure
      .input(
        z.object({
          preferredStrategy: z.number().optional(),
          autoMode: z.boolean().optional(),
          notificationFrequency: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) return null;
        return await upsertUserPreferences(ctx.user.id, input);
      }),
  }),

  ml: router({
    discoverPatterns: publicProcedure
      .input(
        z.object({
          lastNConcursos: z.number().optional().default(50),
        })
      )
      .query(async ({ input }) => {
        return await discoverPatterns(input.lastNConcursos);
      }),

    numberCorrelations: publicProcedure
      .input(
        z.object({
          lastNConcursos: z.number().optional().default(50),
        })
      )
      .query(async ({ input }) => {
        return await calculateNumberCorrelations(input.lastNConcursos);
      }),

    cyclePhases: publicProcedure
      .input(
        z.object({
          lastNConcursos: z.number().optional().default(50),
        })
      )
      .query(async ({ input }) => {
        return await analyzeCyclePhases(input.lastNConcursos);
      }),

    performanceMetrics: publicProcedure
      .input(
        z.object({
          strategyId: z.number(),
          lastNConcursos: z.number().optional().default(50),
        })
      )
      .query(async ({ input }) => {
        return await calculatePerformanceMetrics(input.strategyId, input.lastNConcursos);
      }),

    executeLearningCycle: publicProcedure
      .input(
        z.object({
          concursoNumber: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        return await executeLearningCycle(input.concursoNumber);
      }),
  }),

  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await NotificationService.getUnreadNotifications(ctx.user!.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input }) => {
        await NotificationService.markAsRead(input.notificationId);
        return { success: true };
      }),
  }),

  sync: router({
    status: publicProcedure.query(() => {
      return JobSchedulerService.getStatus();
    }),

    syncNow: publicProcedure
      .input(
        z.object({
          startDraw: z.number().optional(),
          endDraw: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const result = await JobSchedulerService.runManualSync(input.startDraw, input.endDraw);
          return { success: true, ...result };
        } catch (error) {
          return { success: false, error: String(error) };
        }
      }),

    history: publicProcedure
      .input(z.object({ limit: z.number().optional().default(10) }))
      .query(async ({ input }) => {
        return await NotificationService.getSyncHistory(input.limit);
      }),
  }),

  export: router({
    csv: protectedProcedure
      .input(
        z.object({
          games: z.array(z.array(z.number())),
          strategy: z.string().optional(),
          includeStats: z.boolean().optional().default(true),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const csv = ExportService.generateCSV(input.games, {
          includeStats: input.includeStats,
          includeHeader: true,
          userName: ctx.user?.name,
          strategy: input.strategy,
        });
        const fileName = ExportService.generateFileName("csv", input.strategy);
        return { csv, fileName };
      }),

    pdf: protectedProcedure
      .input(
        z.object({
          games: z.array(z.array(z.number())),
          strategy: z.string().optional(),
          includeStats: z.boolean().optional().default(true),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const pdfText = ExportService.generatePDFText(input.games, {
          includeStats: input.includeStats,
          includeHeader: true,
          userName: ctx.user?.name,
          strategy: input.strategy,
        });
        const fileName = ExportService.generateFileName("pdf", input.strategy);
        return { pdfText, fileName };
      }),

    excel: protectedProcedure
      .input(
        z.object({
          games: z.array(z.array(z.number())),
          strategy: z.string().optional(),
          includeStats: z.boolean().optional().default(true),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const excelData = ExportService.generateExcelData(input.games, {
          includeStats: input.includeStats,
          includeHeader: true,
          userName: ctx.user?.name,
          strategy: input.strategy,
        });
        const fileName = ExportService.generateFileName("xlsx", input.strategy);
        return { excelData, fileName };
      }),
  }),

  advancedML: router({
    bayesian: publicProcedure
      .input(z.object({ lastNConcursos: z.number().optional().default(100) }))
      .query(async ({ input }) => {
        return await calculateBayesianProbabilities(input.lastNConcursos);
      }),

    markov: publicProcedure
      .input(z.object({ lastNConcursos: z.number().optional().default(100) }))
      .query(async ({ input }) => {
        return await calculateMarkovChains(input.lastNConcursos);
      }),

    anomalies: publicProcedure
      .input(z.object({ lastNConcursos: z.number().optional().default(100) }))
      .query(async ({ input }) => {
        return await detectAnomalies(input.lastNConcursos);
      }),

    cycles: publicProcedure
      .input(z.object({ lastNConcursos: z.number().optional().default(100) }))
      .query(async ({ input }) => {
        return await clusterCycles(input.lastNConcursos);
      }),

    ensemble: publicProcedure
      .input(z.object({ lastNConcursos: z.number().optional().default(100) }))
      .query(async ({ input }) => {
        return await ensembleVoting(input.lastNConcursos);
      }),

    seasonality: publicProcedure
      .input(z.object({ lastNConcursos: z.number().optional().default(200) }))
      .query(async ({ input }) => {
        return await detectSeasonality(input.lastNConcursos);
      }),

    multiStep: publicProcedure
      .input(
        z.object({
          steps: z.number().optional().default(5),
          lastNConcursos: z.number().optional().default(100),
        })
      )
      .query(async ({ input }) => {
        return await predictMultiStep(input.steps, input.lastNConcursos);
      }),

    advancedScore: publicProcedure
      .input(z.object({ lastNConcursos: z.number().optional().default(100) }))
      .query(async ({ input }) => {
        return await calculateAdvancedCombinedScore(input.lastNConcursos);
      }),
  }),

  reinforcement: reinforcementRouter,
  ai: aiRouter,
  learning: learningRouter,
  caixa: caixaRouter,
  feedback: feedbackRouter,
  report: reportRouter,
  brainChat: brainChatRouter,
  analytics: analyticsRouter,
  analysis: analysisRouter,
  strategy: strategyRouter,
  aiStrategy: aiStrategyRouter,
  aiKnowledge: aiKnowledgeRouter,
  aiCommand: aiCommandRouter,
  aiApproval: aiApprovalRouter,
  aiAutoImprovement: aiAutoImprovementRouter,
  aiWebhook: aiWebhookRouter,
  aiAutomaticFeedback: aiAutomaticFeedbackRouter,
  aiAnalysisControl: aiAnalysisControlRouter,
  aiAnomalyNotification: aiAnomalyNotificationRouter,
  aiUIControl: aiUIControlRouter,
  aiUISync: aiUISyncRouter,
  userUIPreferences: userUIPreferencesRouter,
  aiMemory: aiMemoryRouter,
  aiTools: aiToolsRouter,
  aiAdvancedTools: aiAdvancedToolsRouter,
  fastWebSearch: fastWebSearchRouter,
});

export type AppRouter = typeof appRouter;
