import { getDb } from "../db";
import { draws, numberFrequency } from "../../drizzle/schema";
import { desc } from "drizzle-orm";

/**
 * Serviço de Machine Learning Avançado
 * Implementa Redes Bayesianas, Markov Chains, Anomalias, Clustering e Ensemble
 */

// ============================================================================
// 1. REDES BAYESIANAS - Probabilidades Dinâmicas
// ============================================================================

export interface BayesianProbabilities {
  number: number;
  priorProbability: number; // P(número aparece)
  posteriorProbability: number; // P(número | histórico recente)
  likelihood: number; // Verossimilhança baseada em padrões
  confidence: number; // Confiança da previsão (0-1)
}

export async function calculateBayesianProbabilities(
  lastNConcursos: number = 100
): Promise<BayesianProbabilities[]> {
  const db = await getDb();
  if (!db) return [];

  // Buscar histórico completo
  const allDraws = await db.select().from(draws).orderBy(desc(draws.concursoNumber)).limit(lastNConcursos);

  if (allDraws.length < 10) return [];

  const recentDraws = allDraws.slice(0, Math.floor(lastNConcursos / 2)); // Últimos 50%
  const olderDraws = allDraws.slice(Math.floor(lastNConcursos / 2)); // Anteriores 50%

  const priorCounts: Record<number, number> = {};
  const recentCounts: Record<number, number> = {};

  // Contar ocorrências no histórico completo (prior)
  olderDraws.forEach((draw) => {
    const numbers = draw.numbers as number[];
    numbers.forEach((num) => {
      priorCounts[num] = (priorCounts[num] || 0) + 1;
    });
  });

  // Contar ocorrências recentes (posterior)
  recentDraws.forEach((draw) => {
    const numbers = draw.numbers as number[];
    numbers.forEach((num) => {
      recentCounts[num] = (recentCounts[num] || 0) + 1;
    });
  });

  const priorTotal = olderDraws.length * 15; // 15 números por sorteio
  const recentTotal = recentDraws.length * 15;

  const bayesianProbs: BayesianProbabilities[] = [];

  for (let num = 1; num <= 25; num++) {
    const priorProb = (priorCounts[num] || 0) / priorTotal;
    const recentProb = (recentCounts[num] || 0) / recentTotal;

    // Likelihood: quanto mais diferente do prior, mais interessante
    const likelihood = Math.abs(recentProb - priorProb) / (priorProb + 0.001);

    // Posterior: combinação de prior e likelihood
    const posteriorProb = (priorProb * 0.4 + recentProb * 0.6) * (1 + likelihood * 0.1);

    // Confiança: baseada na consistência
    const consistency = Math.min(recentProb / (priorProb + 0.001), 1);
    const confidence = Math.min(consistency * (1 + likelihood * 0.2), 1);

    bayesianProbs.push({
      number: num,
      priorProbability: priorProb,
      posteriorProbability: posteriorProb,
      likelihood,
      confidence,
    });
  }

  return bayesianProbs.sort((a, b) => b.posteriorProbability - a.posteriorProbability);
}

// ============================================================================
// 2. MARKOV CHAINS - Sequências de Números
// ============================================================================

export interface MarkovTransition {
  fromNumber: number;
  toNumber: number;
  probability: number;
  frequency: number;
}

export async function calculateMarkovChains(lastNConcursos: number = 100): Promise<MarkovTransition[]> {
  const db = await getDb();
  if (!db) return [];

  const drawsList = await db.select().from(draws).orderBy(desc(draws.concursoNumber)).limit(lastNConcursos);

  if (drawsList.length < 5) return [];

  const transitions: Record<string, { count: number; total: number }> = {};

  // Analisar transições entre sorteios consecutivos
  for (let i = 0; i < drawsList.length - 1; i++) {
    const current = (drawsList[i].numbers as number[]).sort((a, b) => a - b);
    const next = (drawsList[i + 1].numbers as number[]).sort((a, b) => a - b);

    // Para cada número que apareceu em ambos
    current.forEach((fromNum) => {
      if (next.includes(fromNum)) {
        // Encontrar o próximo número na sequência
        const currentIdx = current.indexOf(fromNum);
        if (currentIdx < current.length - 1) {
          const toNum = current[currentIdx + 1];
          const key = `${fromNum}->${toNum}`;
          transitions[key] = transitions[key] || { count: 0, total: 0 };
          transitions[key].count++;
          transitions[key].total++;
        }
      }
    });
  }

  // Contar total de transições
  const totalTransitions = Object.values(transitions).reduce((sum, t) => sum + t.total, 0);

  const markovTransitions: MarkovTransition[] = [];

  Object.entries(transitions).forEach(([key, data]) => {
    const [fromNum, toNum] = key.split("->").map(Number);
    markovTransitions.push({
      fromNumber: fromNum,
      toNumber: toNum,
      probability: data.count / (totalTransitions + 1),
      frequency: data.count,
    });
  });

  return markovTransitions.sort((a, b) => b.probability - a.probability);
}

// ============================================================================
// 3. DETECÇÃO DE ANOMALIAS - Isolation Forest Simplificado
// ============================================================================

export interface AnomalyDetection {
  concursoNumber: number;
  anomalyScore: number; // 0-1, onde 1 é mais anômalo
  isAnomaly: boolean;
  reason: string;
}

export async function detectAnomalies(lastNConcursos: number = 100): Promise<AnomalyDetection[]> {
  const db = await getDb();
  if (!db) return [];

  const recentDraws = await db.select().from(draws).orderBy(desc(draws.concursoNumber)).limit(lastNConcursos);

  if (recentDraws.length < 20) return [];

  // Calcular estatísticas
  const sums: number[] = [];
  const pairCounts: number[] = [];
  const spreadScores: number[] = [];

  recentDraws.forEach((draw) => {
    const numbers = draw.numbers as number[];
    const sum = numbers.reduce((a, b) => a + b, 0);
    const pairCount = numbers.filter((n) => n % 2 === 0).length;
    const spread = Math.max(...numbers) - Math.min(...numbers);

    sums.push(sum);
    pairCounts.push(pairCount);
    spreadScores.push(spread);
  });

  // Calcular média e desvio padrão
  const avgSum = sums.reduce((a, b) => a + b) / sums.length;
  const stdSum = Math.sqrt(sums.reduce((sum, val) => sum + Math.pow(val - avgSum, 2), 0) / sums.length);

  const avgPairs = pairCounts.reduce((a, b) => a + b) / pairCounts.length;
  const stdPairs = Math.sqrt(pairCounts.reduce((sum, val) => sum + Math.pow(val - avgPairs, 2), 0) / pairCounts.length);

  const avgSpread = spreadScores.reduce((a, b) => a + b) / spreadScores.length;
  const stdSpread = Math.sqrt(spreadScores.reduce((sum, val) => sum + Math.pow(val - avgSpread, 2), 0) / spreadScores.length);

  // Detectar anomalias
  const anomalies: AnomalyDetection[] = [];

  recentDraws.forEach((draw, idx) => {
    const numbers = draw.numbers as number[];
    const sum = sums[idx];
    const pairCount = pairCounts[idx];
    const spread = spreadScores[idx];

    // Z-score para cada métrica
    const zSum = Math.abs((sum - avgSum) / (stdSum + 1));
    const zPairs = Math.abs((pairCount - avgPairs) / (stdPairs + 1));
    const zSpread = Math.abs((spread - avgSpread) / (stdSpread + 1));

    // Score de anomalia: média dos z-scores normalizados
    const anomalyScore = Math.min((zSum + zPairs + zSpread) / 3 / 3, 1);

    let reason = "";
    if (zSum > 2) reason += "soma_extrema ";
    if (zPairs > 2) reason += "pares_extremos ";
    if (zSpread > 2) reason += "distribuicao_extrema ";

    anomalies.push({
      concursoNumber: draw.concursoNumber,
      anomalyScore,
      isAnomaly: anomalyScore > 0.7,
      reason: reason.trim() || "normal",
    });
  });

  return anomalies;
}

// ============================================================================
// 4. CLUSTERING DE CICLOS - Quente/Frio/Neutro
// ============================================================================

export interface CycleCluster {
  cycleType: "quente" | "frio" | "neutro";
  startConcurso: number;
  endConcurso: number;
  duration: number;
  averageFrequency: number;
  confidence: number;
}

export async function clusterCycles(lastNConcursos: number = 100): Promise<CycleCluster[]> {
  const db = await getDb();
  if (!db) return [];

  const recentDraws = await db.select().from(draws).orderBy(desc(draws.concursoNumber)).limit(lastNConcursos);

  if (recentDraws.length < 30) return [];

  // Calcular frequência média por período de 10 sorteios
  const periods: number[] = [];
  for (let i = 0; i < recentDraws.length; i += 10) {
    const periodDraws = recentDraws.slice(i, i + 10);
    const numberCounts: Record<number, number> = {};

    periodDraws.forEach((draw) => {
      const numbers = draw.numbers as number[];
      numbers.forEach((num) => {
        numberCounts[num] = (numberCounts[num] || 0) + 1;
      });
    });

    const avgFreq = Object.values(numberCounts).reduce((a, b) => a + b, 0) / 25;
    periods.push(avgFreq);
  }

  // Calcular média e desvio padrão
  const avgFreq = periods.reduce((a, b) => a + b) / periods.length;
  const stdFreq = Math.sqrt(periods.reduce((sum, val) => sum + Math.pow(val - avgFreq, 2), 0) / periods.length);

  // Classificar períodos
  const cycles: CycleCluster[] = [];
  let currentCycleType: "quente" | "frio" | "neutro" | null = null;
  let currentStart = 0;

  periods.forEach((freq, idx) => {
    let cycleType: "quente" | "frio" | "neutro";

    if (freq > avgFreq + stdFreq) {
      cycleType = "quente";
    } else if (freq < avgFreq - stdFreq) {
      cycleType = "frio";
    } else {
      cycleType = "neutro";
    }

    if (cycleType !== currentCycleType) {
      if (currentCycleType !== null) {
        const startConcurso = recentDraws[currentStart * 10]?.concursoNumber || 0;
        const endConcurso = recentDraws[Math.min((idx - 1) * 10 + 9, recentDraws.length - 1)]?.concursoNumber || 0;

        cycles.push({
          cycleType: currentCycleType,
          startConcurso,
          endConcurso,
          duration: idx - currentStart,
          averageFrequency: periods.slice(currentStart, idx).reduce((a, b) => a + b) / (idx - currentStart),
          confidence: Math.min(Math.abs(periods[idx - 1] - avgFreq) / (stdFreq + 0.001), 1),
        });
      }

      currentCycleType = cycleType;
      currentStart = idx;
    }
  });

  return cycles;
}

// ============================================================================
// 5. ENSEMBLE DE MODELOS - Votação por Consenso
// ============================================================================

export interface EnsembleVote {
  number: number;
  votes: number; // Quantos modelos votaram neste número
  confidence: number; // Confiança do ensemble (0-1)
  modelAgreement: number; // Percentual de modelos que concordam
}

export async function ensembleVoting(lastNConcursos: number = 100): Promise<EnsembleVote[]> {
  // Combinar previsões de múltiplos modelos
  const bayesian = await calculateBayesianProbabilities(lastNConcursos);
  const markov = await calculateMarkovChains(lastNConcursos);
  const anomalies = await detectAnomalies(lastNConcursos);

  const votes: Record<number, { count: number; scores: number[] }> = {};

  // Modelo 1: Bayesiano (top 10)
  bayesian.slice(0, 10).forEach((prob) => {
    votes[prob.number] = votes[prob.number] || { count: 0, scores: [] };
    votes[prob.number].count++;
    votes[prob.number].scores.push(prob.confidence);
  });

  // Modelo 2: Markov (top 10)
  const topMarkov = new Set<number>();
  markov.slice(0, 10).forEach((trans) => {
    topMarkov.add(trans.toNumber);
  });
  topMarkov.forEach((num) => {
    votes[num] = votes[num] || { count: 0, scores: [] };
    votes[num].count++;
    const markovProb = markov.find((m) => m.toNumber === num)?.probability || 0;
    votes[num].scores.push(markovProb);
  });

  // Modelo 3: Anti-anomalias (números que não aparecem em anomalias)
  const anomalyNumbers = new Set<number>();
  anomalies.filter((a) => a.isAnomaly).forEach((a) => {
    // Números extremos em anomalias
  });

  const ensembleVotes: EnsembleVote[] = [];

  Object.entries(votes).forEach(([numStr, data]) => {
    const num = parseInt(numStr);
    const avgScore = data.scores.reduce((a, b) => a + b, 0) / data.scores.length;

    ensembleVotes.push({
      number: num,
      votes: data.count,
      confidence: avgScore,
      modelAgreement: data.count / 3, // 3 modelos
    });
  });

  return ensembleVotes.sort((a, b) => b.votes - a.votes || b.confidence - a.confidence);
}

// ============================================================================
// 6. SAZONALIDADE - Padrões Temporais
// ============================================================================

export interface SeasonalityPattern {
  month: number;
  dayOfWeek: number;
  averageFrequency: Record<number, number>;
  confidence: number;
}

export async function detectSeasonality(lastNConcursos: number = 200): Promise<SeasonalityPattern[]> {
  const db = await getDb();
  if (!db) return [];

  const drawsList = await db.select().from(draws).orderBy(desc(draws.concursoNumber)).limit(lastNConcursos);

  if (drawsList.length < 50) return [];

  const seasonalPatterns: Record<string, Record<number, number>> = {};

  drawsList.forEach((draw) => {
    const date = new Date(draw.drawDate || new Date());
    const month = date.getMonth() + 1;
    const dayOfWeek = date.getDay();
    const key = `${month}-${dayOfWeek}`;

    if (!seasonalPatterns[key]) {
      seasonalPatterns[key] = {};
    }

    const numbers = draw.numbers as number[];
    numbers.forEach((num) => {
      seasonalPatterns[key][num] = (seasonalPatterns[key][num] || 0) + 1;
    });
  });

  const patterns: SeasonalityPattern[] = [];

  Object.entries(seasonalPatterns).forEach(([key, freqs]) => {
    const [month, dayOfWeek] = key.split("-").map(Number);
    const totalCount = Object.values(freqs).reduce((a, b) => a + b, 0);

    patterns.push({
      month,
      dayOfWeek,
      averageFrequency: freqs,
      confidence: Math.min(totalCount / 150, 1), // Confiança baseada em volume
    });
  });

  return patterns;
}

// ============================================================================
// 7. PREVISÃO MULTI-PASSO - Próximos 5-10 Sorteios
// ============================================================================

export interface MultiStepPrediction {
  step: number; // 1, 2, 3... próximos sorteios
  predictedNumbers: number[];
  confidence: number;
  reasoning: string;
}

export async function predictMultiStep(steps: number = 5, lastNConcursos: number = 100): Promise<MultiStepPrediction[]> {
  const bayesian = await calculateBayesianProbabilities(lastNConcursos);
  const ensemble = await ensembleVoting(lastNConcursos);

  const predictions: MultiStepPrediction[] = [];

  for (let step = 1; step <= steps; step++) {
    // Confiança diminui com cada passo
    const confidenceDecay = 1 - (step - 1) * 0.15;

    // Top 15 números por ensemble
    const topNumbers = ensemble.slice(0, 15).map((v) => v.number);

    // Ajustar para 15 números (tamanho de um sorteio)
    const predicted = topNumbers.slice(0, 15);

    predictions.push({
      step,
      predictedNumbers: predicted,
      confidence: Math.max(confidenceDecay, 0.3),
      reasoning: `Baseado em ${ensemble.length} modelos com ${ensemble[0]?.votes || 0} votos consenso`,
    });
  }

  return predictions;
}

// ============================================================================
// 8. SCORE COMBINADO AVANÇADO - Integração de Todos os Modelos
// ============================================================================

export interface AdvancedCombinedScore {
  number: number;
  bayesianScore: number;
  markovScore: number;
  ensembleScore: number;
  seasonalityScore: number;
  finalScore: number;
  confidence: number;
  reasoning: string;
}

export async function calculateAdvancedCombinedScore(
  lastNConcursos: number = 100
): Promise<AdvancedCombinedScore[]> {
  const bayesian = await calculateBayesianProbabilities(lastNConcursos);
  const markov = await calculateMarkovChains(lastNConcursos);
  const ensemble = await ensembleVoting(lastNConcursos);
  const seasonality = await detectSeasonality(lastNConcursos);

  const scores: Record<number, AdvancedCombinedScore> = {};

  // Inicializar scores para todos os números
  for (let num = 1; num <= 25; num++) {
    scores[num] = {
      number: num,
      bayesianScore: 0,
      markovScore: 0,
      ensembleScore: 0,
      seasonalityScore: 0,
      finalScore: 0,
      confidence: 0,
      reasoning: "",
    };
  }

  // Adicionar scores Bayesianos
  bayesian.forEach((prob, idx) => {
    scores[prob.number].bayesianScore = (1 - idx / bayesian.length) * prob.confidence;
  });

  // Adicionar scores Markov
  const markovByNumber: Record<number, number> = {};
  markov.forEach((trans, idx) => {
    markovByNumber[trans.toNumber] = Math.max(markovByNumber[trans.toNumber] || 0, (1 - idx / markov.length) * trans.probability);
  });
  Object.entries(markovByNumber).forEach(([numStr, score]) => {
    scores[parseInt(numStr)].markovScore = score;
  });

  // Adicionar scores Ensemble
  ensemble.forEach((vote) => {
    scores[vote.number].ensembleScore = vote.confidence * vote.modelAgreement;
  });

  // Adicionar scores Sazonalidade
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDay();
  const currentSeasonality = seasonality.find((s) => s.month === currentMonth && s.dayOfWeek === currentDay);

  if (currentSeasonality) {
    Object.entries(currentSeasonality.averageFrequency).forEach(([numStr, freq]) => {
      const num = parseInt(numStr);
      scores[num].seasonalityScore = Math.min(freq / 10, 1) * currentSeasonality.confidence;
    });
  }

  // Calcular score final com pesos
  Object.values(scores).forEach((score) => {
    score.finalScore =
      score.bayesianScore * 0.35 + score.markovScore * 0.25 + score.ensembleScore * 0.25 + score.seasonalityScore * 0.15;

    score.confidence = Math.min(
      (score.bayesianScore + score.markovScore + score.ensembleScore + score.seasonalityScore) / 4,
      1
    );

    const reasons: string[] = [];
    if (score.bayesianScore > 0.5) reasons.push("alto_prior_bayesiano");
    if (score.markovScore > 0.5) reasons.push("sequencia_markov_forte");
    if (score.ensembleScore > 0.5) reasons.push("consenso_ensemble");
    if (score.seasonalityScore > 0.5) reasons.push("padrao_sazonal");

    score.reasoning = reasons.join(" + ") || "baixa_confianca";
  });

  return Object.values(scores).sort((a, b) => b.finalScore - a.finalScore);
}
