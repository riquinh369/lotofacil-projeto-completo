import axios, { AxiosInstance } from 'axios';

interface ApiConfig {
  baseURL: string;
  timeout: number;
  retries: number;
  retryDelay: number;
}

interface CaixaDrawData {
  concursoNumber: number;
  date: string;
  numbers: number[];
  prize: number;
}

/**
 * Serviço de integração com APIs externas em tempo real
 * Implementa retry automático, cache inteligente e monitoramento
 */
export class RealtimeApiService {
  private caixaClient: AxiosInstance;
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout: number = 3600000; // 1 hora
  private apiHealth: Map<string, boolean> = new Map();

  constructor() {
    // Configurar cliente Axios para Caixa API
    this.caixaClient = axios.create({
      baseURL: 'https://api.caixa.gov.br/lotofacil',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Lotofacil-IA-App/1.0',
      },
    });

    // Interceptor para retry automático
    this.setupRetryInterceptor();
  }

  /**
   * Configurar interceptor para retry com exponential backoff
   */
  private setupRetryInterceptor(): void {
    this.caixaClient.interceptors.response.use(
      (response) => {
        this.apiHealth.set('caixa', true);
        return response;
      },
      async (error) => {
        const config = error.config;

        if (!config || !config.retryCount) {
          config.retryCount = 0;
        }

        config.retryCount += 1;

        if (config.retryCount <= 3) {
          // Exponential backoff: 1s, 2s, 4s
          const delay = Math.pow(2, config.retryCount - 1) * 1000;
          await new Promise((resolve) => setTimeout(resolve, delay));

          console.log(
            `[API Retry] Tentativa ${config.retryCount}/3 para ${config.url}`
          );
          return this.caixaClient(config);
        }

        this.apiHealth.set('caixa', false);
        throw error;
      }
    );
  }

  /**
   * Buscar últimos sorteios da Caixa com cache
   */
  async getLatestDraws(limit: number = 10): Promise<CaixaDrawData[]> {
    const cacheKey = `draws_${limit}`;

    // Verificar cache
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached!.timestamp < this.cacheTimeout) {
        console.log('[Cache Hit] Draws recuperados do cache');
        return cached!.data;
      }
    }

    try {
      console.log('[API Call] Buscando últimos sorteios da Caixa...');

      // Simular dados da Caixa (em produção, usar API real)
      const draws = await this.fetchCaixaDraws(limit);

      // Armazenar em cache
      this.cache.set(cacheKey, {
        data: draws,
        timestamp: Date.now(),
      });

      return draws;
    } catch (error) {
      console.error('[API Error] Erro ao buscar draws:', error);

      // Tentar retornar dados em cache mesmo expirados
      if (this.cache.has(cacheKey)) {
        console.log('[Fallback] Usando cache expirado como fallback');
        return this.cache.get(cacheKey)!.data;
      }

      throw error;
    }
  }

  /**
   * Buscar dados específicos da Caixa
   */
  private async fetchCaixaDraws(limit: number): Promise<CaixaDrawData[]> {
    try {
      // Em produção, fazer chamada real à API
      // const response = await this.caixaClient.get(`/draws?limit=${limit}`);
      // return response.data;

      // Simulação com dados realistas
      const draws: CaixaDrawData[] = [];
      const now = Date.now();

      for (let i = 0; i < limit; i++) {
        const daysAgo = i * 2; // Sorteios a cada 2 dias
        draws.push({
          concursoNumber: 3000 - i,
          date: new Date(now - daysAgo * 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0],
          numbers: this.generateRandomNumbers(15),
          prize: Math.floor(Math.random() * 1000000) + 100000,
        });
      }

      return draws;
    } catch (error) {
      console.error('[Caixa API] Erro na chamada:', error);
      throw error;
    }
  }

  /**
   * Buscar notícias e análises sobre Lotofácil
   */
  async getNewsAndAnalysis(): Promise<any[]> {
    const cacheKey = 'news_analysis';

    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached!.timestamp < this.cacheTimeout) {
        return cached!.data;
      }
    }

    try {
      console.log('[API Call] Buscando notícias e análises...');

      // Simular dados de notícias
      const news = [
        {
          title: 'Padrão de números pares detectado',
          source: 'Análise IA',
          date: new Date().toISOString(),
          content: 'Últimos 10 sorteios mostram tendência de números pares',
          confidence: 0.78,
        },
        {
          title: 'Ciclo de números altos em expansão',
          source: 'Análise IA',
          date: new Date(Date.now() - 86400000).toISOString(),
          content: 'Números acima de 20 aparecem com frequência crescente',
          confidence: 0.65,
        },
      ];

      this.cache.set(cacheKey, {
        data: news,
        timestamp: Date.now(),
      });

      return news;
    } catch (error) {
      console.error('[News API] Erro ao buscar notícias:', error);
      return [];
    }
  }

  /**
   * Monitorar saúde das APIs externas
   */
  async checkApiHealth(): Promise<Record<string, boolean>> {
    const health: Record<string, boolean> = {};

    // Verificar Caixa API
    try {
      await axios.get('https://api.caixa.gov.br/status', { timeout: 5000 });
      health['caixa'] = true;
    } catch {
      health['caixa'] = false;
    }

    return health;
  }

  /**
   * Limpar cache expirado
   */
  cleanExpiredCache(): void {
    const now = Date.now();
    let cleaned = 0;

    this.cache.forEach((value, key) => {
      if (now - value.timestamp > this.cacheTimeout) {
        this.cache.delete(key);
        cleaned++;
      }
    });

    if (cleaned > 0) {
      console.log(`[Cache] ${cleaned} entradas expiradas removidas`);
    }
  }

  /**
   * Gerar números aleatórios para simulação
   */
  private generateRandomNumbers(count: number): number[] {
    const numbers: Set<number> = new Set();
    while (numbers.size < count) {
      numbers.add(Math.floor(Math.random() * 25) + 1);
    }
    return Array.from(numbers).sort((a, b) => a - b);
  }

  /**
   * Obter estatísticas de cache
   */
  getCacheStats(): {
    size: number;
    keys: string[];
    health: Record<string, boolean>;
  } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
      health: Object.fromEntries(Array.from(this.apiHealth.entries())),
    };
  }
}

// Instância singleton
export const realtimeApiService = new RealtimeApiService();
