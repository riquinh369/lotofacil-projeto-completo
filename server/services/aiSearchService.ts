import { getDb } from '../db';
import { draws } from '../../drizzle/schema';
import { desc, gte } from 'drizzle-orm';

/**
 * Serviço de pesquisa para o Cérebro IA
 * Permite que a IA pesquise dados em tempo real
 */
export class AISearchService {
  /**
   * Pesquisar sorteios recentes
   */
  static async searchRecentDraws(limit: number = 10) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const recentDraws = await db
      .select()
      .from(draws)
      .orderBy(desc(draws.drawDate))
      .limit(limit);

    return {
      total: recentDraws.length,
      draws: recentDraws.map((d: any) => ({
        concursoNumber: d.concursoNumber,
        drawDate: d.drawDate,
        numbers: d.numbers,
        prizePool: d.prizePool,
      })),
    };
  }

  /**
   * Pesquisar sorteios por período
   */
  static async searchDrawsByPeriod(startDate: Date, endDate: Date) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const periodDraws = await db
      .select()
      .from(draws)
      .where(gte(draws.drawDate, startDate))
      .orderBy(desc(draws.drawDate));

    return {
      period: { start: startDate, end: endDate },
      total: periodDraws.length,
      draws: periodDraws.map((d: any) => ({
        concursoNumber: d.concursoNumber,
        drawDate: d.drawDate,
        numbers: d.numbers,
      })),
    };
  }

  /**
   * Pesquisar números mais frequentes
   */
  static async searchMostFrequentNumbers(limit: number = 15) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const allDraws = await db.select().from(draws).orderBy(desc(draws.drawDate)).limit(100);

    const frequencyMap = new Map<number, number>();

    allDraws.forEach((draw: any) => {
      draw.numbers.forEach((num: number) => {
        frequencyMap.set(num, (frequencyMap.get(num) || 0) + 1);
      });
    });

    const sorted = Array.from(frequencyMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([num, freq]) => ({
        number: num,
        frequency: freq,
        percentage: ((freq / (allDraws.length * 15)) * 100).toFixed(2),
      }));

    return {
      period: 'Last 100 draws',
      mostFrequent: sorted,
    };
  }

  /**
   * Pesquisar números menos frequentes
   */
  static async searchLeastFrequentNumbers(limit: number = 15) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const allDraws = await db.select().from(draws).orderBy(desc(draws.drawDate)).limit(100);

    const frequencyMap = new Map<number, number>();

    // Inicializar todos os números de 1 a 25
    for (let i = 1; i <= 25; i++) {
      frequencyMap.set(i, 0);
    }

    allDraws.forEach((draw: any) => {
      draw.numbers.forEach((num: number) => {
        frequencyMap.set(num, (frequencyMap.get(num) || 0) + 1);
      });
    });

    const sorted = Array.from(frequencyMap.entries())
      .sort((a, b) => a[1] - b[1])
      .slice(0, limit)
      .map(([num, freq]) => ({
        number: num,
        frequency: freq,
        percentage: ((freq / (allDraws.length * 15)) * 100).toFixed(2),
      }));

    return {
      period: 'Last 100 draws',
      leastFrequent: sorted,
    };
  }

  /**
   * Pesquisar padrões de números
   */
  static async searchNumberPatterns() {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const recentDraws = await db
      .select()
      .from(draws)
      .orderBy(desc(draws.drawDate))
      .limit(50);

    const patterns = {
      evenOddRatio: this.analyzeEvenOddRatio(recentDraws),
      primeNumbers: this.analyzePrimeNumbers(recentDraws),
      consecutiveNumbers: this.analyzeConsecutiveNumbers(recentDraws),
      sumRange: this.analyzeSumRange(recentDraws),
    };

    return patterns;
  }

  /**
   * Analisar razão par/ímpar
   */
  private static analyzeEvenOddRatio(draws: any[]): Record<string, unknown> {
    let evenCount = 0;
    let oddCount = 0;

    draws.forEach((draw: any) => {
      draw.numbers.forEach((num: number) => {
        if (num % 2 === 0) evenCount++;
        else oddCount++;
      });
    });

    return {
      even: evenCount,
      odd: oddCount,
      ratio: (evenCount / oddCount).toFixed(2),
      avgPerDraw: {
        even: (evenCount / draws.length).toFixed(2),
        odd: (oddCount / draws.length).toFixed(2),
      },
    };
  }

  /**
   * Analisar números primos
   */
  private static analyzePrimeNumbers(draws: any[]): Record<string, unknown> {
    const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23];
    let primeCount = 0;

    draws.forEach((draw: any) => {
      draw.numbers.forEach((num: number) => {
        if (primes.includes(num)) primeCount++;
      });
    });

    return {
      primeNumbers: primes,
      totalPrimes: primeCount,
      avgPerDraw: (primeCount / draws.length).toFixed(2),
      percentage: ((primeCount / (draws.length * 15)) * 100).toFixed(2),
    };
  }

  /**
   * Analisar números consecutivos
   */
  private static analyzeConsecutiveNumbers(draws: any[]): Record<string, unknown> {
    let consecutiveCount = 0;
    let maxConsecutive = 0;

    draws.forEach((draw: any) => {
      const sorted = [...draw.numbers].sort((a: number, b: number) => a - b);
      for (let i = 0; i < sorted.length - 1; i++) {
        if (sorted[i + 1] - sorted[i] === 1) {
          consecutiveCount++;
          maxConsecutive = Math.max(maxConsecutive, 2);
        }
      }
    });

    return {
      pairsOfConsecutive: consecutiveCount,
      avgPerDraw: (consecutiveCount / draws.length).toFixed(2),
      maxConsecutiveFound: maxConsecutive,
    };
  }

  /**
   * Analisar faixa de soma
   */
  private static analyzeSumRange(draws: any[]): Record<string, unknown> {
    const sums = draws.map((draw: any) => draw.numbers.reduce((a: number, b: number) => a + b, 0));

    const avgSum = (sums.reduce((a: number, b: number) => a + b, 0) / sums.length).toFixed(0);
    const minSum = Math.min(...sums);
    const maxSum = Math.max(...sums);

    return {
      averageSum: avgSum,
      minSum,
      maxSum,
      range: maxSum - minSum,
      distribution: {
        low: sums.filter((s: number) => s < 150).length,
        medium: sums.filter((s: number) => s >= 150 && s <= 200).length,
        high: sums.filter((s: number) => s > 200).length,
      },
    };
  }

  /**
   * Pesquisar estatísticas gerais
   */
  static async searchGeneralStatistics() {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const allDraws = await db.select().from(draws).orderBy(desc(draws.drawDate));

    if (allDraws.length === 0) {
      return { error: 'No draws found' };
    }

    const stats = {
      totalDraws: allDraws.length,
      dateRange: {
        oldest: allDraws[allDraws.length - 1].drawDate,
        newest: allDraws[0].drawDate,
      },
      averagePrizePool: (
        allDraws.reduce((sum: number, d: any) => sum + parseFloat(d.prizePool || 0), 0) /
        allDraws.length
      ).toFixed(2),
      totalPrizePool: allDraws
        .reduce((sum: number, d: any) => sum + parseFloat(d.prizePool || 0), 0)
        .toFixed(2),
      numbersAnalyzed: allDraws.length * 15,
    };

    return stats;
  }

  /**
   * Pesquisar por número específico
   */
  static async searchByNumber(number: number) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const allDraws = await db.select().from(draws).orderBy(desc(draws.drawDate)).limit(200);

    const occurrences = allDraws.filter((draw: any) => draw.numbers.includes(number));

    const lastOccurrence = occurrences.length > 0 ? occurrences[0].drawDate : null;
    const daysSinceLastOccurrence = lastOccurrence
      ? Math.floor((Date.now() - new Date(lastOccurrence).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    return {
      number,
      occurrences: occurrences.length,
      percentage: ((occurrences.length / allDraws.length) * 100).toFixed(2),
      lastOccurrence,
      daysSinceLastOccurrence,
      trend: occurrences.length > allDraws.length / 15 ? 'hot' : 'cold',
    };
  }

  /**
   * Gerar relatório de pesquisa
   */
  static async generateSearchReport() {
    const recentDraws = await this.searchRecentDraws(5);
    const mostFrequent = await this.searchMostFrequentNumbers(10);
    const patterns = await this.searchNumberPatterns();
    const stats = await this.searchGeneralStatistics();

    return {
      timestamp: new Date(),
      recentDraws,
      mostFrequent,
      patterns,
      statistics: stats,
    };
  }
}
