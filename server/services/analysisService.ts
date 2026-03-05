import { getAllDraws } from "../db";

/**
 * Analisar frequência de números com base em dados históricos
 */
export async function analyzeNumberFrequency() {
  const draws = await getAllDraws();
  if (draws.length === 0) return null;

  const frequencies: Record<number, { count: number; lastDraw: number; absent: number }> = {};

  for (let i = 1; i <= 25; i++) {
    frequencies[i] = { count: 0, lastDraw: 0, absent: 0 };
  }

  draws.forEach((draw) => {
    const numbers = draw.numbers as number[];
    numbers.forEach((num) => {
      frequencies[num].count++;
      frequencies[num].lastDraw = draw.concursoNumber;
    });
  });

  const lastDraw = draws[draws.length - 1];
  const lastDrawNumbers = (lastDraw?.numbers as number[]) || [];

  for (let i = 1; i <= 25; i++) {
    if (!lastDrawNumbers.includes(i)) {
      frequencies[i].absent = lastDraw.concursoNumber - frequencies[i].lastDraw;
    }
  }

  return frequencies;
}

/**
 * Calcular score combinado para cada número
 */
export async function calculateCombinedScore(
  frequencies: Record<number, { count: number; lastDraw: number; absent: number }>,
  draws: any[],
  top5Numbers: number[] = []
) {
  if (draws.length === 0) return {};

  const scores: Record<number, number> = {};
  const lastDraw = draws[draws.length - 1];
  const lastDrawNumbers = (lastDraw?.numbers as number[]) || [];

  const last7 = draws.slice(-7);
  const last15 = draws.slice(-15);
  const last30 = draws.slice(-30);

  const freq7: Record<number, number> = {};
  const freq15: Record<number, number> = {};
  const freq30: Record<number, number> = {};

  for (let i = 1; i <= 25; i++) {
    freq7[i] = 0;
    freq15[i] = 0;
    freq30[i] = 0;
  }

  last7.forEach((draw) => {
    const numbers = draw.numbers as number[];
    numbers.forEach((num) => (freq7[num]++));
  });

  last15.forEach((draw) => {
    const numbers = draw.numbers as number[];
    numbers.forEach((num) => (freq15[num]++));
  });

  last30.forEach((draw) => {
    const numbers = draw.numbers as number[];
    numbers.forEach((num) => (freq30[num]++));
  });

  for (let i = 1; i <= 25; i++) {
    const freq7Score = (freq7[i] / 7) * 100;
    const top5Score = top5Numbers.includes(i) ? 100 : 0;
    const absentScore = Math.max(0, 100 - frequencies[i].absent * 5);
    const repetitionScore = lastDrawNumbers.includes(i) ? 100 : 0;

    scores[i] = freq7Score * 0.4 + top5Score * 0.3 + absentScore * 0.2 + repetitionScore * 0.1;
  }

  return scores;
}

/**
 * Identificar fase do ciclo
 */
export function identifyCyclePhase(newNumbers: number, repeatedNumbers: number): "start" | "middle" | "end" {
  if (newNumbers >= 8) return "start";
  if (repeatedNumbers >= 10) return "end";
  return "middle";
}

/**
 * Validar equilíbrio pares/ímpares
 */
export function validatePairOddBalance(numbers: number[]): boolean {
  const pairs = numbers.filter((n) => n % 2 === 0).length;
  const odds = numbers.filter((n) => n % 2 === 1).length;
  return (pairs === 7 && odds === 8) || (pairs === 8 && odds === 7);
}

/**
 * Validar soma de dezenas (180-220)
 */
export function validateSum(numbers: number[]): boolean {
  const sum = numbers.reduce((a, b) => a + b, 0);
  return sum >= 180 && sum <= 220;
}

/**
 * Validar distribuição por posição
 */
export function validatePositionDistribution(numbers: number[]): boolean {
  const ranges = {
    "1-5": numbers.filter((n) => n >= 1 && n <= 5).length,
    "6-10": numbers.filter((n) => n >= 6 && n <= 10).length,
    "11-15": numbers.filter((n) => n >= 11 && n <= 15).length,
    "16-20": numbers.filter((n) => n >= 16 && n <= 20).length,
    "21-25": numbers.filter((n) => n >= 21 && n <= 25).length,
  };

  return Object.values(ranges).every((count) => count >= 2 && count <= 4);
}

/**
 * Simular estratégia contra dados históricos
 */
export async function simulateStrategy(
  strategyGames: number[][],
  draws: any[]
): Promise<{
  totalMatches15: number;
  totalMatches14: number;
  totalMatches13: number;
  totalMatches12: number;
  hitRate: number;
  averageReturn: number;
}> {
  let matches15 = 0;
  let matches14 = 0;
  let matches13 = 0;
  let matches12 = 0;

  draws.forEach((draw) => {
    const drawNumbers = new Set(draw.numbers as number[]);

    strategyGames.forEach((gameNumbers) => {
      const matchCount = gameNumbers.filter((n) => drawNumbers.has(n)).length;

      if (matchCount === 15) matches15++;
      else if (matchCount === 14) matches14++;
      else if (matchCount === 13) matches13++;
      else if (matchCount === 12) matches12++;
    });
  });

  const totalHits = matches15 + matches14 + matches13 + matches12;
  const hitRate = (totalHits / (strategyGames.length * draws.length)) * 100;

  const costPerGame = 3.5;
  const totalCost = strategyGames.length * costPerGame;
  const estimatedReturn = matches15 * 1000 + matches14 * 100 + matches13 * 20 + matches12 * 5;
  const averageReturn = (estimatedReturn / totalCost) * 100;

  return {
    totalMatches15: matches15,
    totalMatches14: matches14,
    totalMatches13: matches13,
    totalMatches12: matches12,
    hitRate,
    averageReturn,
  };
}
