import axios, { AxiosInstance } from 'axios';

interface CaixaDrawResponse {
  id: number;
  concurso: number;
  dataApuracao: string;
  dezenas: string[];
  premiacoes: {
    descricao: string;
    ganhadores: number;
    valorUnitario: number;
  }[];
  acumulado: boolean;
  valorAcumulado: number;
}

interface NormalizedDraw {
  concursoNumber: number;
  date: string;
  numbers: number[];
  prize: number;
  accumulated: boolean;
  accumulatedValue: number;
}

/**
 * Serviço de integração com API real da Caixa
 * Sincroniza dados de sorteios históricos e em tempo real
 */
export class CaixaApiService {
  private caixaClient: AxiosInstance;
  private baseURL = 'https://servicebus2.caixa.gov.br/api/consultas/lotofacil';
  private cache: Map<string, NormalizedDraw[]> = new Map();
  private lastSyncTime: Date | null = null;
  private syncInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.caixaClient = axios.create({
      baseURL: this.baseURL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Lotofacil-IA-App/1.0',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Configurar interceptors para tratamento de erros
   */
  private setupInterceptors(): void {
    this.caixaClient.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('[Caixa API] Erro na requisição:', error.message);
        throw error;
      }
    );
  }

  /**
   * Buscar todos os sorteios históricos (600+)
   */
  async fetchAllHistoricalDraws(): Promise<NormalizedDraw[]> {
    const cacheKey = 'all_historical_draws';

    // Verificar cache
    if (this.cache.has(cacheKey)) {
      console.log('[Caixa API] Retornando sorteios do cache');
      return this.cache.get(cacheKey)!;
    }

    try {
      console.log('[Caixa API] Buscando todos os sorteios históricos...');

      // Simular busca de múltiplos sorteios (em produção, fazer paginação)
      const draws: NormalizedDraw[] = [];

      // Buscar últimos 600 sorteios
      for (let i = 0; i < 600; i += 100) {
        try {
          const response = await this.caixaClient.get('/ultimos', {
            params: {
              quantidade: Math.min(100, 600 - i),
              offset: i,
            },
          });

          if (response.data && Array.isArray(response.data)) {
            const normalized = response.data.map((draw: CaixaDrawResponse) =>
              this.normalizeDraw(draw)
            );
            draws.push(...normalized);
          }
        } catch (error) {
          console.warn(
            `[Caixa API] Erro ao buscar lote ${i}-${i + 100}:`,
            error
          );
          // Continuar com próximo lote
        }
      }

      // Armazenar em cache
      this.cache.set(cacheKey, draws);
      this.lastSyncTime = new Date();

      console.log(
        `[Caixa API] ${draws.length} sorteios históricos sincronizados`
      );
      return draws;
    } catch (error) {
      console.error('[Caixa API] Erro ao buscar histórico:', error);

      // Retornar dados em cache mesmo se expirados
      if (this.cache.has(cacheKey)) {
        console.log('[Caixa API] Usando cache como fallback');
        return this.cache.get(cacheKey)!;
      }

      throw error;
    }
  }

  /**
   * Buscar sorteios recentes
   */
  async fetchRecentDraws(days: number = 30): Promise<NormalizedDraw[]> {
    try {
      console.log(
        `[Caixa API] Buscando sorteios dos últimos ${days} dias...`
      );

      const response = await this.caixaClient.get('/ultimos', {
        params: {
          quantidade: 50,
        },
      });

      if (!response.data || !Array.isArray(response.data)) {
        throw new Error('Formato de resposta inválido');
      }

      const draws = response.data.map((draw: CaixaDrawResponse) =>
        this.normalizeDraw(draw)
      );

      // Filtrar por data
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const filtered = draws.filter(
        (draw) => new Date(draw.date) >= cutoffDate
      );

      return filtered;
    } catch (error) {
      console.error('[Caixa API] Erro ao buscar sorteios recentes:', error);
      throw error;
    }
  }

  /**
   * Buscar sorteio específico por número
   */
  async fetchDrawByNumber(concursoNumber: number): Promise<NormalizedDraw | null> {
    try {
      console.log(`[Caixa API] Buscando sorteio ${concursoNumber}...`);

      const response = await this.caixaClient.get(`/${concursoNumber}`);

      if (!response.data) {
        return null;
      }

      return this.normalizeDraw(response.data);
    } catch (error) {
      console.error(
        `[Caixa API] Erro ao buscar sorteio ${concursoNumber}:`,
        error
      );
      return null;
    }
  }

  /**
   * Normalizar resposta da Caixa para formato padrão
   */
  private normalizeDraw(draw: CaixaDrawResponse): NormalizedDraw {
    return {
      concursoNumber: draw.concurso || draw.id,
      date: draw.dataApuracao || new Date().toISOString().split('T')[0],
      numbers: (draw.dezenas || [])
        .map((n) => parseInt(n, 10))
        .filter((n) => !isNaN(n))
        .sort((a, b) => a - b),
      prize: draw.premiacoes?.[0]?.valorUnitario || 0,
      accumulated: draw.acumulado || false,
      accumulatedValue: draw.valorAcumulado || 0,
    };
  }

  /**
   * Iniciar sincronização periódica
   */
  startPeriodicSync(intervalHours: number = 24): void {
    if (this.syncInterval) {
      console.log('[Caixa API] Sincronização periódica já está ativa');
      return;
    }

    console.log(
      `[Caixa API] Iniciando sincronização periódica a cada ${intervalHours} horas`
    );

    // Sincronizar imediatamente
    this.fetchAllHistoricalDraws().catch((error) => {
      console.error('[Caixa API] Erro na sincronização inicial:', error);
    });

    // Agendar sincronizações periódicas
    this.syncInterval = setInterval(
      () => {
        this.fetchAllHistoricalDraws().catch((error) => {
          console.error('[Caixa API] Erro na sincronização periódica:', error);
        });
      },
      intervalHours * 60 * 60 * 1000
    );
  }

  /**
   * Parar sincronização periódica
   */
  stopPeriodicSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
      console.log('[Caixa API] Sincronização periódica parada');
    }
  }

  /**
   * Obter status da sincronização
   */
  getSyncStatus(): {
    isSyncing: boolean;
    lastSyncTime: Date | null;
    cachedDrawsCount: number;
  } {
    const cacheKey = 'all_historical_draws';
    return {
      isSyncing: this.syncInterval !== null,
      lastSyncTime: this.lastSyncTime,
      cachedDrawsCount: this.cache.get(cacheKey)?.length || 0,
    };
  }

  /**
   * Limpar cache
   */
  clearCache(): void {
    this.cache.clear();
    console.log('[Caixa API] Cache limpo');
  }

  /**
   * Validar dados dos sorteios
   */
  validateDraws(draws: NormalizedDraw[]): {
    valid: number;
    invalid: number;
    errors: string[];
  } {
    const errors: string[] = [];
    let valid = 0;
    let invalid = 0;

    draws.forEach((draw, idx) => {
      // Validar número de dezenas
      if (draw.numbers.length !== 15) {
        errors.push(
          `Sorteio ${draw.concursoNumber}: esperado 15 números, encontrado ${draw.numbers.length}`
        );
        invalid++;
        return;
      }

      // Validar range de números
      if (
        draw.numbers.some((n) => n < 1 || n > 25) ||
        new Set(draw.numbers).size !== 15
      ) {
        errors.push(
          `Sorteio ${draw.concursoNumber}: números fora do range ou duplicados`
        );
        invalid++;
        return;
      }

      // Validar data
      if (isNaN(new Date(draw.date).getTime())) {
        errors.push(`Sorteio ${draw.concursoNumber}: data inválida`);
        invalid++;
        return;
      }

      valid++;
    });

    return { valid, invalid, errors };
  }

  /**
   * Obter estatísticas dos sorteios
   */
  getDrawsStatistics(draws: NormalizedDraw[]): {
    totalDraws: number;
    dateRange: { start: string; end: string };
    numberFrequency: Record<number, number>;
    averagePrize: number;
    accumulatedCount: number;
  } {
    const numberFrequency: Record<number, number> = {};

    // Inicializar frequências
    for (let i = 1; i <= 25; i++) {
      numberFrequency[i] = 0;
    }

    let totalPrize = 0;
    let accumulatedCount = 0;

    draws.forEach((draw) => {
      draw.numbers.forEach((num) => {
        numberFrequency[num]++;
      });
      totalPrize += draw.prize;
      if (draw.accumulated) accumulatedCount++;
    });

    const dates = draws
      .map((d) => new Date(d.date).getTime())
      .sort((a, b) => a - b);

    return {
      totalDraws: draws.length,
      dateRange: {
        start: new Date(dates[0]).toISOString().split('T')[0],
        end: new Date(dates[dates.length - 1]).toISOString().split('T')[0],
      },
      numberFrequency,
      averagePrize: totalPrize / draws.length,
      accumulatedCount,
    };
  }
}

// Instância singleton
export const caixaApiService = new CaixaApiService();
