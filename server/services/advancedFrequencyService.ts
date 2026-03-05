import { getDb } from '../db';
import { draws } from '../../drizzle/schema';

export class AdvancedFrequencyService {
  /**
   * Calcula frequência histórica detalhada para cada número
   */
  static async getDetailedFrequency(periods: number[] = [10, 50, 100, 500]) {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const allDraws = await db.select().from(draws).orderBy(draws.createdAt);
      const totalDraws = allDraws.length;

      const frequencyData: Record<number, any> = {};

      // Inicializar dados para cada número
      for (let i = 1; i <= 25; i++) {
        frequencyData[i] = {
          number: i,
          totalOccurrences: 0,
          totalPercentage: 0,
          byPeriod: {},
          position: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0, 13: 0, 14: 0, 15: 0 },
          daysWithoutAppearing: 0,
          lastAppearance: null as Date | null,
          frequency: 'normal' as 'hot' | 'cold' | 'normal',
        };
      }

      // Processar cada sorteio
      allDraws.forEach((draw: any, index: number) => {
        const numbers = draw.numbers as number[];
        
        numbers.forEach((num: number, position: number) => {
          if (frequencyData[num]) {
            frequencyData[num].totalOccurrences++;
            frequencyData[num].position[position + 1]++;
            frequencyData[num].lastAppearance = draw.drawDate;
          }
        });
      });

      // Calcular percentuais e períodos
      periods.forEach((period: number) => {
        const recentDraws = allDraws.slice(-period);
        // Garantir acesso aos dados
        const firstKey = Object.keys(frequencyData)[0];
        if (firstKey) frequencyData[parseInt(firstKey)];

        Object.keys(frequencyData).forEach((key: string) => {
          const num = parseInt(key);
          let occurrencesInPeriod = 0;

          recentDraws.forEach((draw: any) => {
            const numbers = draw.numbers as number[];
            if (numbers.includes(num)) {
              occurrencesInPeriod++;
            }
          });

          frequencyData[num].byPeriod[period] = {
            occurrences: occurrencesInPeriod,
            percentage: (occurrencesInPeriod / period) * 100,
          };
        });
      });

      // Calcular percentual total
      Object.keys(frequencyData).forEach((key: string) => {
        const num = parseInt(key);
        frequencyData[num].totalPercentage = (frequencyData[num].totalOccurrences / totalDraws) * 100;
        
        // Calcular dias sem aparecer
        if (frequencyData[num].lastAppearance) {
          const now = new Date();
          const daysAgo = Math.floor((now.getTime() - frequencyData[num].lastAppearance.getTime()) / (1000 * 60 * 60 * 24));
          frequencyData[num].daysWithoutAppearing = daysAgo;
        }

        // Classificar como quente, frio ou normal
        const recentPercentage = frequencyData[num].byPeriod[50]?.percentage || 0;
        if (recentPercentage > 12) {
          frequencyData[num].frequency = 'hot';
        } else if (recentPercentage < 2) {
          frequencyData[num].frequency = 'cold';
        }
      });

      return frequencyData;
    } catch (error) {
      console.error('Erro ao calcular frequência detalhada:', error);
      throw error;
    }
  }

  /**
   * Calcula frequência por posição
   */
  static async getFrequencyByPosition() {
    try {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const allDraws = await db.select().from(draws);
      const positionFrequency: Record<number, Record<number, number>> = {};

      // Inicializar
      for (let pos = 1; pos <= 15; pos++) {
        positionFrequency[pos] = {};
        for (let num = 1; num <= 25; num++) {
          positionFrequency[pos][num] = 0;
        }
      }

      // Contar ocorrências por posição
      allDraws.forEach((draw: any) => {
        const numbers = draw.numbers as number[];
        numbers.forEach((num: number, index: number) => {
          positionFrequency[index + 1][num]++;
        });
      });

      return positionFrequency;
    } catch (error) {
      console.error('Erro ao calcular frequência por posição:', error);
      throw error;
    }
  }

  /**
   * Identifica números quentes e frios
   */
  static async getHotAndColdNumbers(periodDays: number = 30) {
    try {
      const frequency = await this.getDetailedFrequency([50, 100]);
      const now = new Date();
      const cutoffDate = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);

      const hotNumbers: any[] = [];
      const coldNumbers: any[] = [];

      Object.values(frequency).forEach((num: any) => {
        const recentPercentage = num.byPeriod[50]?.percentage || 0;
        
        if (recentPercentage > 15) {
          hotNumbers.push({
            number: num.number,
            percentage: recentPercentage,
            occurrences: num.byPeriod[50]?.occurrences || 0,
            daysWithoutAppearing: num.daysWithoutAppearing,
          });
        } else if (recentPercentage < 2) {
          coldNumbers.push({
            number: num.number,
            percentage: recentPercentage,
            occurrences: num.byPeriod[50]?.occurrences || 0,
            daysWithoutAppearing: num.daysWithoutAppearing,
          });
        }
      });

      return {
        hot: hotNumbers.sort((a, b) => b.percentage - a.percentage),
        cold: coldNumbers.sort((a, b) => a.percentage - b.percentage),
      };
    } catch (error) {
      console.error('Erro ao identificar números quentes/frios:', error);
      throw error;
    }
  }
}
