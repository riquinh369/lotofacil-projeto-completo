import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import {
  recordFeedback,
  adjustWeightsWithQLearning,
  getCurrentWeights,
  calculatePerformanceEvolution,
  calculateReward,
  getBestModel,
} from "../services/reinforcementLearningService";
import { calculateAdvancedCombinedScore } from "../services/advancedMLService";

export const reinforcementRouter = router({
  // Registrar feedback de uma previsão
  recordFeedback: protectedProcedure
    .input(
      z.object({
        drawNumber: z.number(),
        predictedNumbers: z.array(z.number()),
        actualNumbers: z.array(z.number()),
        correctPredictions: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const accuracy = input.correctPredictions / input.predictedNumbers.length;
      const reward = calculateReward(input.correctPredictions, input.predictedNumbers.length);

      await recordFeedback({
        drawNumber: input.drawNumber,
        predictedNumbers: input.predictedNumbers,
        actualNumbers: input.actualNumbers,
        correctPredictions: input.correctPredictions,
        accuracy,
        reward,
        timestamp: new Date(),
      });

      // Ajustar pesos automaticamente
      const adjustments = await adjustWeightsWithQLearning({
        drawNumber: input.drawNumber,
        predictedNumbers: input.predictedNumbers,
        actualNumbers: input.actualNumbers,
        correctPredictions: input.correctPredictions,
        accuracy,
        reward,
        timestamp: new Date(),
      });

      return {
        success: true,
        accuracy,
        reward,
        adjustments,
      };
    }),

  // Obter pesos atuais
  getWeights: publicProcedure.query(async () => {
    return getCurrentWeights();
  }),

  // Obter evolução de desempenho
  getPerformanceEvolution: publicProcedure
    .input(z.object({ lastNFeedbacks: z.number().optional().default(50) }))
    .query(async ({ input }) => {
      return await calculatePerformanceEvolution(input.lastNFeedbacks);
    }),

  // Obter melhor modelo
  getBestModel: publicProcedure.query(async () => {
    return getBestModel();
  }),

  // Previsão pública com confiança individual
  predictNextDraw: publicProcedure
    .input(z.object({ lastNConcursos: z.number().optional().default(100) }))
    .query(async ({ input }) => {
      const scores = await calculateAdvancedCombinedScore(input.lastNConcursos);

      // Top 15 números com confiança individual
      const predictions = scores.slice(0, 15).map((score) => ({
        number: score.number,
        confidence: score.confidence,
        finalScore: score.finalScore,
        reasoning: score.reasoning,
        bayesianScore: score.bayesianScore,
        markovScore: score.markovScore,
        ensembleScore: score.ensembleScore,
        seasonalityScore: score.seasonalityScore,
      }));

      // Calcular confiança média do ensemble
      const averageConfidence = predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length;

      return {
        predictedNumbers: predictions.map((p) => p.number),
        predictions,
        averageConfidence,
        timestamp: new Date(),
        model: "ensemble_advanced_ml",
      };
    }),

  // Métricas de desempenho do cérebro
  getBrainMetrics: publicProcedure.query(async () => {
    const weights = getCurrentWeights();
    const evolution = await calculatePerformanceEvolution(50);
    const bestModel = getBestModel();

    return {
      weights,
      averageAccuracy: evolution.averageAccuracy,
      trend: evolution.trend,
      bestModel,
      modelWeights: {
        bayesian: weights.bayesianWeight,
        markov: weights.markovWeight,
        ensemble: weights.ensembleWeight,
        seasonality: weights.seasonalityWeight,
      },
      health: {
        processing: 92,
        learning: evolution.averageAccuracy * 100,
        adaptation: Math.min(weights.bayesianWeight * 100, 100),
      },
    };
  }),
});
