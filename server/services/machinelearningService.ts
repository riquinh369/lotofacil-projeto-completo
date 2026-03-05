import { getDb } from "../db";
import {
  discoveredPatterns,
  strategyAdjustments,
  performanceMetrics,
  numberCorrelations,
  cycleInsights,
  learningHistory,
  predictionModels,
  numberFrequency,
  draws,
} from "../../drizzle/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";

/**
 * Motor de Machine Learning para Aprendizagem Infinita
 * Analisa padrões, descobre insights e melhora continuamente
 */

export interface PatternDiscovery {
  patternType: string;
  numbers: number[];
  confidence: number;
  predictiveValue: number;
}

export interface NumberCorrelationData {
  number1: number;
  number2: number;
  strength: number;
  predictiveValue: number;
}

export interface CyclePhaseData {
  cycleType: string;
  duration: number;
  confidence: number;
  predictedNextPhase: string;
}

/**
 * Descobre padrões recorrentes nos sorteios
 */
export async function discoverPatterns(lastNConcursos: number = 100): Promise<PatternDiscovery[]> {
  const db = await getDb();
  if (!db) return [];

  const patterns: PatternDiscovery[] = [];

  // Buscar últimos sorteios
  const recentDraws = await db
    .select()
    .from(draws)
    .orderBy(desc(draws.concursoNumber))
    .limit(lastNConcursos);

  if (recentDraws.length < 10) return patterns;

  // Padrão 1: Números que repetem frequentemente
  const numberRepetitions: Record<number, number> = {};
  for (let i = 0; i < recentDraws.length - 1; i++) {
    const current = recentDraws[i].numbers as number[];
    const previous = recentDraws[i + 1].numbers as number[];

    current.forEach((num) => {
      if (previous.includes(num)) {
        numberRepetitions[num] = (numberRepetitions[num] || 0) + 1;
      }
    });
  }

  // Números com alta repetição
  const highRepetitions = Object.entries(numberRepetitions)
    .filter(([_, count]) => count > recentDraws.length * 0.3)
    .map(([num]) => parseInt(num));

  if (highRepetitions.length > 0) {
    patterns.push({
      patternType: "número_repetição_alta",
      numbers: highRepetitions,
      confidence: Math.min(highRepetitions.length / 5, 1),
      predictiveValue: 0.65,
    });
  }

  // Padrão 2: Ciclos de ausência
  const frequencyData = await db.select().from(numberFrequency);
  const longAbsences = frequencyData
    .filter((f) => (f.daysAbsent || 0) > 15)
    .map((f) => f.number);

  if (longAbsences.length > 0) {
    patterns.push({
      patternType: "ciclo_ausência_longa",
      numbers: longAbsences,
      confidence: Math.min(longAbsences.length / 8, 1),
      predictiveValue: 0.72,
    });
  }

  // Padrão 3: Anomalias (distribuição anormal)
  const sums = recentDraws.map((d) =>
    (d.numbers as number[]).reduce((a, b) => a + b, 0)
  );
  const avgSum = sums.reduce((a, b) => a + b, 0) / sums.length;
  const stdDev = Math.sqrt(
    sums.reduce((sum, s) => sum + Math.pow(s - avgSum, 2), 0) / sums.length
  );

  const anomalies = recentDraws
    .filter((d) => {
      const sum = (d.numbers as number[]).reduce((a, b) => a + b, 0);
      return Math.abs(sum - avgSum) > 2 * stdDev;
    })
    .flatMap((d) => d.numbers as number[]);

  if (anomalies.length > 0) {
    const uniqueAnomalies = Array.from(new Set(anomalies));
    patterns.push({
      patternType: "anomalia_distribuição",
      numbers: uniqueAnomalies,
      confidence: 0.58,
      predictiveValue: 0.45,
    });
  }

  return patterns;
}

/**
 * Calcula correlações entre números
 */
export async function calculateNumberCorrelations(
  lastNConcursos: number = 100
): Promise<NumberCorrelationData[]> {
  const db = await getDb();
  if (!db) return [];

  const correlations: NumberCorrelationData[] = [];
  const cooccurrences: Record<string, number> = {};

  // Buscar últimos sorteios
  const recentDraws = await db
    .select()
    .from(draws)
    .orderBy(desc(draws.concursoNumber))
    .limit(lastNConcursos);

  // Contar coocorrências
  recentDraws.forEach((draw) => {
    const numbers = draw.numbers as number[];
    for (let i = 0; i < numbers.length; i++) {
      for (let j = i + 1; j < numbers.length; j++) {
        const key = [Math.min(numbers[i], numbers[j]), Math.max(numbers[i], numbers[j])].join("-");
        cooccurrences[key] = (cooccurrences[key] || 0) + 1;
      }
    }
  });

  // Calcular força de correlação
  Object.entries(cooccurrences).forEach(([key, count]) => {
    const [num1, num2] = key.split("-").map(Number);
    const strength = count / recentDraws.length; // Normalizado

    if (strength > 0.15) {
      // Apenas correlações significativas
      correlations.push({
        number1: num1,
        number2: num2,
        strength,
        predictiveValue: Math.min(strength * 1.2, 1),
      });
    }
  });

  return correlations.sort((a, b) => b.strength - a.strength).slice(0, 50);
}

/**
 * Analisa fases de ciclos
 */
export async function analyzeCyclePhases(lastNConcursos: number = 50): Promise<CyclePhaseData[]> {
  const db = await getDb();
  if (!db) return [];

  const phases: CyclePhaseData[] = [];
  const recentDraws = await db
    .select()
    .from(draws)
    .orderBy(desc(draws.concursoNumber))
    .limit(lastNConcursos);

  if (recentDraws.length < 5) return phases;

  // Analisar mudanças na distribuição
  for (let i = 0; i < recentDraws.length - 1; i++) {
    const current = recentDraws[i].numbers as number[];
    const previous = recentDraws[i + 1].numbers as number[];

    const newNumbers = current.filter((n) => !previous.includes(n)).length;
    const repeated = current.filter((n) => previous.includes(n)).length;

    // Classificar fase
    let cycleType = "estável";
    if (newNumbers >= 10) {
      cycleType = "expansão";
    } else if (repeated >= 10) {
      cycleType = "contração";
    }

    if (cycleType !== "estável") {
      phases.push({
        cycleType,
        duration: 1,
        confidence: Math.min(Math.max(newNumbers, repeated) / 15, 1),
        predictedNextPhase: cycleType === "expansão" ? "contração" : "expansão",
      });
    }
  }

  return phases;
}

/**
 * Calcula métricas de desempenho agregadas
 */
export async function calculatePerformanceMetrics(
  strategyId: number,
  lastNConcursos: number = 50
): Promise<{
  avgHitRate: number;
  avgROI: number;
  volatility: number;
  trendDirection: "up" | "down" | "stable";
}> {
  const db = await getDb();
  if (!db)
    return {
      avgHitRate: 0,
      avgROI: 0,
      volatility: 0,
      trendDirection: "stable",
    };

  // Buscar simulações recentes
  const simulations = await db
    .select()
    .from(strategySimulations)
    .where(eq(strategySimulations.strategyId, strategyId))
    .orderBy(desc(strategySimulations.simulationDate))
    .limit(lastNConcursos);

  if (simulations.length === 0) {
    return {
      avgHitRate: 0,
      avgROI: 0,
      volatility: 0,
      trendDirection: "stable",
    };
  }

  const hitRates = simulations
    .map((s) => parseFloat(s.hitRate?.toString() || "0"))
    .filter((h) => h > 0);
  const rois = simulations
    .map((s) => parseFloat(s.averageReturn?.toString() || "0"))
    .filter((r) => r !== 0);

  const avgHitRate = hitRates.length > 0 ? hitRates.reduce((a, b) => a + b) / hitRates.length : 0;
  const avgROI = rois.length > 0 ? rois.reduce((a, b) => a + b) / rois.length : 0;

  // Calcular volatilidade
  const variance =
    hitRates.length > 0
      ? hitRates.reduce((sum, h) => sum + Math.pow(h - avgHitRate, 2), 0) / hitRates.length
      : 0;
  const volatility = Math.sqrt(variance);

  // Determinar tendência
  let trendDirection: "up" | "down" | "stable" = "stable";
  if (simulations.length >= 3) {
    const recent = hitRates.slice(0, 3).reduce((a, b) => a + b) / 3;
    const older = hitRates.slice(-3).reduce((a, b) => a + b) / 3;
    if (recent > older * 1.05) {
      trendDirection = "up";
    } else if (recent < older * 0.95) {
      trendDirection = "down";
    }
  }

  return {
    avgHitRate,
    avgROI,
    volatility,
    trendDirection,
  };
}

/**
 * Registra evento de aprendizagem
 */
export async function recordLearningEvent(
  concursoNumber: number,
  eventType: string,
  description: string,
  impact: number,
  dataUsed: number
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    await db.insert(learningHistory).values({
      concursoNumber: concursoNumber,
      eventType: eventType,
      description: description,
      impact: impact.toString(),
      dataUsed: dataUsed,
      resultValidated: false,
    });
  } catch (error) {
    console.error("[ML] Erro ao registrar evento de aprendizagem:", error);
  }
}

/**
 * Cria nova versão do modelo de previsão
 */
export async function createPredictionModelVersion(
  accuracy: number,
  precision: number,
  recall: number,
  trainingDataPoints: number,
  modelParameters: Record<string, unknown>
): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const f1Score = 2 * ((precision * recall) / (precision + recall || 1));
    const modelVersion = Math.floor(Date.now() / 1000);

    await db.insert(predictionModels).values({
      modelVersion,
      trainingDataPoints,
      accuracy: accuracy.toString(),
      precision: precision.toString(),
      recall: recall.toString(),
      f1Score: f1Score.toString(),
      modelParameters,
      isActive: true,
    });

    return modelVersion;
  } catch (error) {
    console.error("[ML] Erro ao criar versão do modelo:", error);
    return null;
  }
}

/**
 * Executa ciclo completo de aprendizagem
 */
export async function executeLearningCycle(concursoNumber: number): Promise<{
  patternsFound: number;
  correlationsFound: number;
  phasesAnalyzed: number;
}> {
  try {
    // 1. Descobrir padrões
    const patterns = await discoverPatterns(100);
    const patternsFound = patterns.length;

    // 2. Calcular correlações
    const correlations = await calculateNumberCorrelations(100);
    const correlationsFound = correlations.length;

    // 3. Analisar ciclos
    const phases = await analyzeCyclePhases(50);
    const phasesAnalyzed = phases.length;

    // 4. Registrar evento de aprendizagem
    await recordLearningEvent(
      concursoNumber,
      "learning_cycle_completed",
      `Descobertos ${patternsFound} padrões, ${correlationsFound} correlações e ${phasesAnalyzed} fases de ciclo`,
      (patternsFound + correlationsFound) * 2,
      100
    );

    return {
      patternsFound,
      correlationsFound,
      phasesAnalyzed,
    };
  } catch (error) {
    console.error("[ML] Erro durante ciclo de aprendizagem:", error);
    return {
      patternsFound: 0,
      correlationsFound: 0,
      phasesAnalyzed: 0,
    };
  }
}

// Importar strategySimulations se necessário
import { strategySimulations } from "../../drizzle/schema";
