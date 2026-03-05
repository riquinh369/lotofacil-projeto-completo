import { getDb } from '../db';
import { draws } from '../../drizzle/schema';

export class PatternDetectionService {
  /**
   * Detecta padrões de repetição entre sorteios consecutivos
   */
  static async getRepetitionPatterns() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const allDraws = await db.select().from(draws).orderBy(draws.createdAt);
      const repetitionStats: any[] = [];

      for (let i = 1; i < allDraws.length; i++) {
        const currentNumbers = allDraws[i].numbers as number[];
        const previousNumbers = allDraws[i - 1].numbers as number[];

        const repeated = currentNumbers.filter((n: number) => previousNumbers.includes(n));
        repetitionStats.push({
          concursoNumber: allDraws[i].concursoNumber,
          drawDate: allDraws[i].drawDate,
          repeatedCount: repeated.length,
          repeatedNumbers: repeated,
          percentage: (repeated.length / 15) * 100,
        });
      }

      // Calcular média
      const average = repetitionStats.reduce((sum: number, stat: any) => sum + stat.repeatedCount, 0) / repetitionStats.length;
      const standardDeviation = Math.sqrt(
        repetitionStats.reduce((sum: number, stat: any) => sum + Math.pow(stat.repeatedCount - average, 2), 0) / repetitionStats.length
      );

      return {
        statistics: repetitionStats.slice(-50), // Últimos 50
        average: Math.round(average * 100) / 100,
        standardDeviation: Math.round(standardDeviation * 100) / 100,
        expectedRange: `${Math.round((average - standardDeviation) * 100) / 100} - ${Math.round((average + standardDeviation) * 100) / 100}`,
      };
    } catch (error) {
      console.error('Erro ao detectar padrões de repetição:', error);
      throw error;
    }
  }

  /**
   * Analisa distribuição de pares e ímpares
   */
  static async getEvenOddPatterns() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const allDraws = await db.select().from(draws).orderBy(draws.createdAt);
      const evenOddStats: any[] = [];

      allDraws.forEach((draw: any) => {
        const numbers = draw.numbers as number[];
        const evenCount = numbers.filter((n: number) => n % 2 === 0).length;
        const oddCount = numbers.filter((n: number) => n % 2 !== 0).length;

        evenOddStats.push({
          concursoNumber: draw.concursoNumber,
          drawDate: draw.drawDate,
          evenCount,
          oddCount,
          ratio: `${evenCount}E - ${oddCount}O`,
        });
      });

      // Calcular distribuições mais comuns
      const ratioFrequency: Record<string, number> = {};
      evenOddStats.forEach((stat: any) => {
        ratioFrequency[stat.ratio] = (ratioFrequency[stat.ratio] || 0) + 1;
      });

      const sortedRatios = Object.entries(ratioFrequency)
        .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
        .slice(0, 5)
        .map(([ratio, count]: [string, number]) => ({
          ratio,
          occurrences: count,
          percentage: ((count / evenOddStats.length) * 100).toFixed(2),
        }));

      return {
        recentPatterns: evenOddStats.slice(-50),
        mostCommonRatios: sortedRatios,
        expectedRatio: '7-8 ou 8-7',
      };
    } catch (error) {
      console.error('Erro ao analisar padrões pares/ímpares:', error);
      throw error;
    }
  }

  /**
   * Analisa padrões de soma
   */
  static async getSumPatterns() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const allDraws = await db.select().from(draws).orderBy(draws.createdAt);
      const sumStats: any[] = [];

      allDraws.forEach((draw: any) => {
        const numbers = draw.numbers as number[];
        const sum = numbers.reduce((a: number, b: number) => a + b, 0);

        sumStats.push({
          concursoNumber: draw.concursoNumber,
          drawDate: draw.drawDate,
          sum,
          range: sum >= 180 && sum <= 220 ? 'ideal' : sum < 180 ? 'baixa' : 'alta',
        });
      });

      // Calcular estatísticas
      const sums = sumStats.map((s: any) => s.sum);
      const average = sums.reduce((a: number, b: number) => a + b, 0) / sums.length;
      const min = Math.min(...sums);
      const max = Math.max(...sums);
      const idealCount = sumStats.filter((s: any) => s.range === 'ideal').length;

      return {
        recentPatterns: sumStats.slice(-50),
        statistics: {
          average: Math.round(average),
          min,
          max,
          idealRange: '180-220',
          idealPercentage: ((idealCount / sumStats.length) * 100).toFixed(2),
        },
      };
    } catch (error) {
      console.error('Erro ao analisar padrões de soma:', error);
      throw error;
    }
  }

  /**
   * Analisa padrões de linhas e colunas
   */
  static async getLineColumnPatterns() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const allDraws = await db.select().from(draws).orderBy(draws.createdAt);
      const lineColumnStats: any[] = [];

      allDraws.forEach((draw: any) => {
        const numbers = draw.numbers as number[];
        const lines: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        const columns: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

        numbers.forEach((num: number) => {
          const line = Math.ceil(num / 5);
          const column = ((num - 1) % 5) + 1;
          lines[line]++;
          columns[column]++;
        });

        lineColumnStats.push({
          concursoNumber: draw.concursoNumber,
          drawDate: draw.drawDate,
          lines,
          columns,
        });
      });

      return {
        recentPatterns: lineColumnStats.slice(-50),
        analysis: 'Padrões de distribuição por linha e coluna',
      };
    } catch (error) {
      console.error('Erro ao analisar padrões de linhas/colunas:', error);
      throw error;
    }
  }

  /**
   * Detecta ciclos de números
   */
  static async getCyclePatterns() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const allDraws = await db.select().from(draws).orderBy(draws.createdAt);
      const allNumbersAppeared = new Set<number>();
      const cycleData: any[] = [];
      let currentCycleStart = 0;

      allDraws.forEach((draw: any, index: number) => {
        const numbers = draw.numbers as number[];
        numbers.forEach((n: number) => allNumbersAppeared.add(n));

        // Verificar se todos os 25 números já apareceram
        if (allNumbersAppeared.size === 25) {
          cycleData.push({
            cycleEnd: index,
            drawsInCycle: index - currentCycleStart,
            startDate: allDraws[currentCycleStart].drawDate,
            endDate: draw.drawDate,
          });
          allNumbersAppeared.clear();
          currentCycleStart = index + 1;
        }
      });

      const averageDrawsPerCycle = cycleData.length > 0 
        ? cycleData.reduce((sum: number, c: any) => sum + c.drawsInCycle, 0) / cycleData.length 
        : 0;

      return {
        completedCycles: cycleData,
        averageDrawsPerCycle: Math.round(averageDrawsPerCycle),
        currentCycleProgress: ((allNumbersAppeared.size / 25) * 100).toFixed(2),
        numbersNotYetInCurrentCycle: Array.from({ length: 25 }, (_: any, i: number) => i + 1).filter((n: number) => !allNumbersAppeared.has(n)),
      };
    } catch (error) {
      console.error('Erro ao detectar ciclos:', error);
      throw error;
    }
  }
}
