import { getDb } from "../db";
import { learningHistory, strategyAdjustments } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

/**
 * Serviço de Reinforcement Learning
 * Implementa Q-learning simplificado para ajuste automático de pesos
 */

export interface ModelWeights {
  bayesianWeight: number; // 0-1
  markovWeight: number; // 0-1
  ensembleWeight: number; // 0-1
  seasonalityWeight: number; // 0-1
  anomalyWeight: number; // 0-1
  cycleWeight: number; // 0-1
}

export interface FeedbackRecord {
  drawNumber: number;
  predictedNumbers: number[];
  actualNumbers: number[];
  correctPredictions: number;
  accuracy: number; // 0-1
  reward: number; // -1 a 1
  timestamp: Date;
}

export interface WeightAdjustment {
  modelName: string;
  oldWeight: number;
  newWeight: number;
  adjustment: number;
  reason: string;
}

// Estado global de pesos (em produção, seria armazenado no banco)
let currentWeights: ModelWeights = {
  bayesianWeight: 0.35,
  markovWeight: 0.25,
  ensembleWeight: 0.25,
  seasonalityWeight: 0.15,
  anomalyWeight: 0.0,
  cycleWeight: 0.0,
};

// Hiperparâmetros de Q-learning
const LEARNING_RATE = 0.1; // α (alpha)
const DISCOUNT_FACTOR = 0.9; // γ (gamma)
const EXPLORATION_RATE = 0.1; // ε (epsilon)

/**
 * Registra feedback de uma previsão
 */
export async function recordFeedback(feedback: FeedbackRecord): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    await db.insert(learningHistory).values({
      concursoNumber: feedback.drawNumber,
      eventType: "prediction_feedback",
      description: JSON.stringify({
        predicted: feedback.predictedNumbers,
        actual: feedback.actualNumbers,
        correct: feedback.correctPredictions,
        accuracy: feedback.accuracy,
        reward: feedback.reward,
      }),
      createdAt: new Date(),
    });
    } catch (error) {
      console.error("[RL] Erro ao registrar feedback:", error);
    }
  }

/**
 * Calcula recompensa (reward) baseada em acertos
 */
export function calculateReward(correctPredictions: number, totalPredicted: number = 15): number {
  // Reward linear: 0 acertos = -1, 15 acertos = 1
  const accuracy = correctPredictions / totalPredicted;
  const reward = accuracy * 2 - 1; // Mapeia [0, 1] para [-1, 1]
  return Math.max(-1, Math.min(1, reward)); // Clamp entre -1 e 1
}

/**
 * Ajusta pesos usando Q-learning
 */
export async function adjustWeightsWithQLearning(feedback: FeedbackRecord): Promise<WeightAdjustment[]> {
  const adjustments: WeightAdjustment[] = [];
  const oldWeights = { ...currentWeights };

  // Calcular recompensa
  const reward = feedback.reward;

  // Q-learning update: w_new = w_old + α * (reward - w_old)
  // Se reward é positivo, aumentar peso; se negativo, diminuir

  // Ajustar Bayesian
  const bayesianAdjustment = LEARNING_RATE * reward * 0.1;
  currentWeights.bayesianWeight = Math.max(0, Math.min(1, currentWeights.bayesianWeight + bayesianAdjustment));
  adjustments.push({
    modelName: "Bayesian",
    oldWeight: oldWeights.bayesianWeight,
    newWeight: currentWeights.bayesianWeight,
    adjustment: bayesianAdjustment,
    reason: reward > 0 ? "Recompensa positiva" : "Recompensa negativa",
  });

  // Ajustar Markov
  const markovAdjustment = LEARNING_RATE * reward * 0.08;
  currentWeights.markovWeight = Math.max(0, Math.min(1, currentWeights.markovWeight + markovAdjustment));
  adjustments.push({
    modelName: "Markov",
    oldWeight: oldWeights.markovWeight,
    newWeight: currentWeights.markovWeight,
    adjustment: markovAdjustment,
    reason: reward > 0 ? "Recompensa positiva" : "Recompensa negativa",
  });

  // Ajustar Ensemble
  const ensembleAdjustment = LEARNING_RATE * reward * 0.08;
  currentWeights.ensembleWeight = Math.max(0, Math.min(1, currentWeights.ensembleWeight + ensembleAdjustment));
  adjustments.push({
    modelName: "Ensemble",
    oldWeight: oldWeights.ensembleWeight,
    newWeight: currentWeights.ensembleWeight,
    adjustment: ensembleAdjustment,
    reason: reward > 0 ? "Recompensa positiva" : "Recompensa negativa",
  });

  // Ajustar Seasonality
  const seasonalityAdjustment = LEARNING_RATE * reward * 0.05;
  currentWeights.seasonalityWeight = Math.max(0, Math.min(1, currentWeights.seasonalityWeight + seasonalityAdjustment));
  adjustments.push({
    modelName: "Seasonality",
    oldWeight: oldWeights.seasonalityWeight,
    newWeight: currentWeights.seasonalityWeight,
    adjustment: seasonalityAdjustment,
    reason: reward > 0 ? "Recompensa positiva" : "Recompensa negativa",
  });

  // Normalizar pesos para somarem 1
  normalizeWeights();

  // Registrar ajustes no banco
  const db = await getDb();
  if (db) {
    try {
    await db.insert(strategyAdjustments).values({
      strategyId: 0,
      adjustmentType: "weight_update",
      adjustmentDetails: {
        adjustments,
        reward,
        timestamp: new Date(),
      },
      successRate: Math.abs(reward).toString(),
      createdAt: new Date(),
    });
    } catch (error) {
      console.error("[RL] Erro ao registrar ajustes:", error);
    }
  }

  return adjustments;
}

/**
 * Normaliza pesos para somarem 1
 */
function normalizeWeights(): void {
  const total =
    currentWeights.bayesianWeight +
    currentWeights.markovWeight +
    currentWeights.ensembleWeight +
    currentWeights.seasonalityWeight +
    currentWeights.anomalyWeight +
    currentWeights.cycleWeight;

  if (total > 0) {
    currentWeights.bayesianWeight /= total;
    currentWeights.markovWeight /= total;
    currentWeights.ensembleWeight /= total;
    currentWeights.seasonalityWeight /= total;
    currentWeights.anomalyWeight /= total;
    currentWeights.cycleWeight /= total;
  }
}

/**
 * Retorna pesos atuais
 */
export function getCurrentWeights(): ModelWeights {
  return { ...currentWeights };
}

/**
 * Define pesos manualmente (para testes ou reset)
 */
export function setWeights(weights: Partial<ModelWeights>): void {
  currentWeights = { ...currentWeights, ...weights };
  normalizeWeights();
}

/**
 * Calcula métrica de evolução de desempenho
 */
export async function calculatePerformanceEvolution(lastNFeedbacks: number = 50): Promise<{
  averageAccuracy: number;
  trend: "improving" | "declining" | "stable";
  accuracyHistory: number[];
}> {
  const db = await getDb();
  if (!db) return { averageAccuracy: 0, trend: "stable", accuracyHistory: [] };

  try {
    const feedbacks = await db
      .select()
      .from(learningHistory)
      .where(eq(learningHistory.eventType, "prediction_feedback"))
      .orderBy(desc(learningHistory.createdAt))
      .limit(lastNFeedbacks);

    const accuracies: number[] = [];

    feedbacks.forEach((f) => {
      try {
        const data = JSON.parse(f.description as string);
        accuracies.push(data.accuracy || 0);
      } catch {
        // Ignorar erros de parsing
      }
    });

    if (accuracies.length === 0) {
      return { averageAccuracy: 0, trend: "stable", accuracyHistory: [] };
    }

    const averageAccuracy = accuracies.reduce((a, b) => a + b, 0) / accuracies.length;

    // Calcular trend: comparar primeira metade com segunda metade
    const midpoint = Math.floor(accuracies.length / 2);
    const firstHalf = accuracies.slice(0, midpoint);
    const secondHalf = accuracies.slice(midpoint);

    const firstHalfAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    let trend: "improving" | "declining" | "stable" = "stable";
    if (secondHalfAvg > firstHalfAvg + 0.05) {
      trend = "improving";
    } else if (secondHalfAvg < firstHalfAvg - 0.05) {
      trend = "declining";
    }

    return {
      averageAccuracy,
      trend,
      accuracyHistory: accuracies.reverse(), // Ordem cronológica
    };
  } catch (error) {
    console.error("[RL] Erro ao calcular evolução:", error);
    return { averageAccuracy: 0, trend: "stable", accuracyHistory: [] };
  }
}

/**
 * Estratégia de exploração vs exploração (ε-greedy)
 */
export function shouldExplore(): boolean {
  return Math.random() < EXPLORATION_RATE;
}

/**
 * Calcula Q-value para uma ação (modelo)
 */
export function calculateQValue(modelName: string, reward: number): number {
  // Q(s,a) = Q(s,a) + α * [r + γ * max(Q(s',a')) - Q(s,a)]
  // Simplificado: Q = reward ponderado pelo peso do modelo

  const weights = getCurrentWeights();
  const modelWeights: Record<string, number> = {
    bayesian: weights.bayesianWeight,
    markov: weights.markovWeight,
    ensemble: weights.ensembleWeight,
    seasonality: weights.seasonalityWeight,
    anomaly: weights.anomalyWeight,
    cycle: weights.cycleWeight,
  };

  const modelWeight = modelWeights[modelName] || 0;
  return modelWeight * reward;
}

/**
 * Retorna melhor modelo baseado em Q-values
 */
export function getBestModel(): string {
  const weights = getCurrentWeights();
  const models: Record<string, number> = {
    bayesian: weights.bayesianWeight,
    markov: weights.markovWeight,
    ensemble: weights.ensembleWeight,
    seasonality: weights.seasonalityWeight,
  };

  let bestModel = "bayesian";
  let bestWeight = weights.bayesianWeight;

  Object.entries(models).forEach(([model, weight]) => {
    if (weight > bestWeight) {
      bestModel = model;
      bestWeight = weight;
    }
  });

  return bestModel;
}

/**
 * Reseta pesos para valores padrão
 */
export function resetWeights(): void {
  currentWeights = {
    bayesianWeight: 0.35,
    markovWeight: 0.25,
    ensembleWeight: 0.25,
    seasonalityWeight: 0.15,
    anomalyWeight: 0.0,
    cycleWeight: 0.0,
  };
}
