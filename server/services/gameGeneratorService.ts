import {
  validatePairOddBalance,
  validateSum,
  validatePositionDistribution,
} from "./analysisService";

/**
 * Gerar números variáveis aleatoriamente com validações
 */
function generateVariableNumbers(
  fixedNumbers: number[],
  scores: Record<number, number>,
  count: number = 13
): number[] {
  const available = Array.from({ length: 25 }, (_, i) => i + 1).filter(
    (n) => !fixedNumbers.includes(n)
  );

  // Ordenar por score (maiores primeiro)
  available.sort((a, b) => (scores[b] || 0) - (scores[a] || 0));

  // Pegar os top números com score
  const topNumbers = available.slice(0, Math.min(count + 5, available.length));

  // Selecionar aleatoriamente dos top números
  const selected: number[] = [];
  const shuffled = topNumbers.sort(() => Math.random() - 0.5);

  for (const num of shuffled) {
    if (selected.length >= count) break;
    selected.push(num);
  }

  return selected;
}

/**
 * Gerar um jogo completo com validações
 */
export function generateGame(
  fixedNumbers: number[],
  scores: Record<number, number>,
  maxAttempts: number = 100
): number[] | null {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const variableNumbers = generateVariableNumbers(fixedNumbers, scores);
    const gameNumbers = [...fixedNumbers, ...variableNumbers].sort((a, b) => a - b);

    if (
      gameNumbers.length === 15 &&
      validatePairOddBalance(gameNumbers) &&
      validateSum(gameNumbers) &&
      validatePositionDistribution(gameNumbers)
    ) {
      return gameNumbers;
    }
  }

  return null;
}

/**
 * Gerar múltiplos jogos para uma estratégia
 */
export function generateMultipleGames(
  fixedNumbers: number[],
  scores: Record<number, number>,
  gameCount: number = 32
): number[][] {
  const games: number[][] = [];
  const maxAttempts = gameCount * 10;
  let attempts = 0;

  while (games.length < gameCount && attempts < maxAttempts) {
    const game = generateGame(fixedNumbers, scores);
    if (game && !games.some((g) => JSON.stringify(g) === JSON.stringify(game))) {
      games.push(game);
    }
    attempts++;
  }

  return games;
}

/**
 * Selecionar dezenas fixas baseado em scores
 */
export function selectFixedNumbers(
  scores: Record<number, number>,
  count: number = 8
): number[] {
  const sortedNumbers = Array.from({ length: 25 }, (_, i) => i + 1).sort(
    (a, b) => (scores[b] || 0) - (scores[a] || 0)
  );

  return sortedNumbers.slice(0, count);
}

/**
 * Gerar jogos para estratégia Híbrida (32 jogos)
 */
export function generateHybridStrategy(scores: Record<number, number>): number[][] {
  const fixedNumbers = selectFixedNumbers(scores, 8);
  return generateMultipleGames(fixedNumbers, scores, 32);
}

/**
 * Gerar jogos para estratégia Intermediária (56 jogos)
 */
export function generateIntermediateStrategy(scores: Record<number, number>): number[][] {
  const fixedNumbers = selectFixedNumbers(scores, 8);
  return generateMultipleGames(fixedNumbers, scores, 56);
}

/**
 * Gerar jogos para estratégia Completa (112 jogos)
 */
export function generateCompleteStrategy(scores: Record<number, number>): number[][] {
  const fixedNumbers = selectFixedNumbers(scores, 8);
  return generateMultipleGames(fixedNumbers, scores, 112);
}

/**
 * Gerar jogos para estratégia Extra (7 fixas, 112 jogos)
 */
export function generateExtraStrategy(scores: Record<number, number>): number[][] {
  const fixedNumbers = selectFixedNumbers(scores, 7);
  return generateMultipleGames(fixedNumbers, scores, 112);
}

/**
 * Calcular estatísticas de um jogo
 */
export function calculateGameStats(numbers: number[]): {
  pairCount: number;
  oddCount: number;
  sum: number;
  distribution: Record<string, number>;
} {
  const pairCount = numbers.filter((n) => n % 2 === 0).length;
  const oddCount = numbers.filter((n) => n % 2 === 1).length;
  const sum = numbers.reduce((a, b) => a + b, 0);

  const distribution = {
    "1-5": numbers.filter((n) => n >= 1 && n <= 5).length,
    "6-10": numbers.filter((n) => n >= 6 && n <= 10).length,
    "11-15": numbers.filter((n) => n >= 11 && n <= 15).length,
    "16-20": numbers.filter((n) => n >= 16 && n <= 20).length,
    "21-25": numbers.filter((n) => n >= 21 && n <= 25).length,
  };

  return { pairCount, oddCount, sum, distribution };
}
