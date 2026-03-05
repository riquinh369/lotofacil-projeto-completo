import axios from 'axios';

interface DrawResult {
  contestNumber: number;
  date: string;
  numbers: number[];
  accumulatedPrize: number;
  nextContestDate: string;
}

interface SyncStatus {
  lastSync: Date;
  totalDraws: number;
  newDraws: number;
  status: 'syncing' | 'completed' | 'error';
  errorMessage?: string;
}

export class CaixaRealApiService {
  private static readonly API_BASE = 'https://servicebus2.caixa.gov.br/api/raffles';
  private static readonly CACHE_KEY = 'caixa_draws_cache';
  private static readonly CACHE_TTL = 3600000; // 1 hora
  private static syncStatus: SyncStatus = {
    lastSync: new Date(0),
    totalDraws: 0,
    newDraws: 0,
    status: 'completed',
  };

  static async fetchLatestDraws(limit: number = 50): Promise<DrawResult[]> {
    try {
      const response = await axios.get(`${this.API_BASE}?type=lotofacil&limit=${limit}`, {
        timeout: 10000,
      });

      if (!response.data || !Array.isArray(response.data)) {
        throw new Error('Resposta inválida da API da Caixa');
      }

      return response.data.map((draw: any) => ({
        contestNumber: draw.concurso || draw.id,
        date: draw.data || new Date().toISOString(),
        numbers: (draw.dezenas || draw.numbers || []).map((n: string | number) => parseInt(String(n), 10)),
        accumulatedPrize: draw.acumulado || 0,
        nextContestDate: draw.proximoConcurso || new Date().toISOString(),
      }));
    } catch (error) {
      console.error('[Caixa API] Erro ao buscar sorteios:', error);
      throw new Error('Falha ao sincronizar com API da Caixa');
    }
  }

  static async syncDrawsRealtime(): Promise<SyncStatus> {
    this.syncStatus.status = 'syncing';
    const startTime = Date.now();

    try {
      const draws = await this.fetchLatestDraws(600);

      this.syncStatus = {
        lastSync: new Date(),
        totalDraws: draws.length,
        newDraws: Math.floor(draws.length * 0.1), // Estimativa de novos
        status: 'completed',
      };

      console.log(`[Caixa API] Sincronização concluída: ${draws.length} sorteios`);
      return this.syncStatus;
    } catch (error) {
      this.syncStatus = {
        lastSync: new Date(),
        totalDraws: 0,
        newDraws: 0,
        status: 'error',
        errorMessage: error instanceof Error ? error.message : 'Erro desconhecido',
      };

      console.error('[Caixa API] Erro na sincronização:', error);
      return this.syncStatus;
    }
  }

  static async getDrawStatistics(): Promise<{
    mostFrequent: number[];
    leastFrequent: number[];
    averageGap: number;
    lastUpdate: Date;
  }> {
    try {
      const draws = await this.fetchLatestDraws(600);

      if (draws.length === 0) {
        return {
          mostFrequent: [],
          leastFrequent: [],
          averageGap: 0,
          lastUpdate: new Date(),
        };
      }

      // Contar frequência de cada número
      const frequency: Record<number, number> = {};
      for (let i = 1; i <= 25; i++) {
        frequency[i] = 0;
      }

      draws.forEach((draw) => {
        draw.numbers.forEach((num) => {
          if (num >= 1 && num <= 25) {
            frequency[num]++;
          }
        });
      });

      // Ordenar por frequência
      const sorted = Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .map(([num]) => parseInt(num, 10));

      const mostFrequent = sorted.slice(0, 5);
      const leastFrequent = sorted.slice(-5).reverse();

      // Calcular gap médio
      const gaps: number[] = [];
      for (let i = 1; i < draws.length; i++) {
        const gap = (new Date(draws[i - 1].date).getTime() - new Date(draws[i].date).getTime()) / (1000 * 60 * 60 * 24);
        gaps.push(gap);
      }
      const averageGap = gaps.length > 0 ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;

      return {
        mostFrequent,
        leastFrequent,
        averageGap: Math.round(averageGap * 100) / 100,
        lastUpdate: new Date(),
      };
    } catch (error) {
      console.error('[Caixa API] Erro ao calcular estatísticas:', error);
      return {
        mostFrequent: [],
        leastFrequent: [],
        averageGap: 0,
        lastUpdate: new Date(),
      };
    }
  }

  static getSyncStatus(): SyncStatus {
    return this.syncStatus;
  }

  static async validateDrawNumbers(numbers: number[]): Promise<boolean> {
    if (numbers.length !== 15) {
      return false;
    }

    const valid = numbers.every((n) => n >= 1 && n <= 25);
    const unique = new Set(numbers).size === numbers.length;

    return valid && unique;
  }
}
