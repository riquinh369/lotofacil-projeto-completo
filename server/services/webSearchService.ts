import axios, { AxiosInstance } from 'axios';
import * as cheerio from 'cheerio';
import { DistributedCacheService } from './distributedCacheService';

export interface WebSearchResult {
  title: string;
  url: string;
  description: string;
  source: string;
  timestamp: number;
  relevance: number;
}

export interface ScrapedData {
  url: string;
  title: string;
  content: string;
  metadata: Record<string, string>;
  timestamp: number;
}

export interface SearchStats {
  totalSearches: number;
  cachedResults: number;
  freshResults: number;
  avgResponseTime: number;
  errorRate: number;
}

/**
 * Serviço de Busca Web em Tempo Real
 * Integra web scraping e APIs de dados externas
 */
export class WebSearchService {
  private static httpClient: AxiosInstance;
  private static stats = {
    totalSearches: 0,
    cachedResults: 0,
    freshResults: 0,
    totalResponseTime: 0,
    errors: 0,
  };

  private static readonly CACHE_TTL = 86400;
  private static readonly REQUEST_TIMEOUT = 2000; // Reduzido para 2s (muito agressivo)
  private static readonly QUICK_CACHE_TTL = 300; // 5 min para cache rapido
  private static readonly USER_AGENT =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

  /**
   * Inicializar serviço
   */
  static initialize(): void {
    this.httpClient = axios.create({
      timeout: this.REQUEST_TIMEOUT,
      headers: {
        'User-Agent': this.USER_AGENT,
      },
    });

    console.log('[WebSearch] Service initialized');
  }

  /**
   * Buscar dados da Caixa Econômica Federal (Lotofácil) - OTIMIZADO FASE 1
   */
  static async searchLotofacilResults(lastNDraws: number = 10): Promise<any[]> {
    const cacheKey = `lotofacil:results:${lastNDraws}`;

    // FASE 1: Cache-First - verificar cache ANTES de tudo
    const cached = DistributedCacheService.get(cacheKey);
    if (cached && Array.isArray(cached)) {
      this.stats.cachedResults++;
      console.log('[WebSearch] Cache hit (Lotofacil)');
      return cached as any[];
    }

    try {
      const startTime = Date.now();

      // Buscar dados da API da Caixa (pública)
      const response = await this.httpClient.get(
        'https://www.loteriascaixa.com.br/wps/portal/loteriascaixa/home/lotofacil'
      );

      const $ = cheerio.load(response.data);
      const results: any[] = [];

      // Extrair dados (estrutura pode variar)
      $('table tbody tr').each((index, element) => {
        if (index < lastNDraws) {
          const cells = $(element).find('td');
          results.push({
            drawNumber: $(cells[0]).text().trim(),
            drawDate: $(cells[1]).text().trim(),
            numbers: $(cells[2]).text().trim().split(' '),
          });
        }
      });

      // Armazenar em cache (duplo: rápido + persistente)
      DistributedCacheService.set(cacheKey, results, this.QUICK_CACHE_TTL);

      const responseTime = Date.now() - startTime;
      this.stats.freshResults++;
      this.stats.totalResponseTime += responseTime;

      return results;
    } catch (error) {
      console.error('[WebSearch] Error searching Lotofácil results:', error);
      this.stats.errors++;
      return [];
    }
  }

  /**
   * Buscar dados de clima
   */
  static async searchWeatherData(city: string): Promise<any> {
    const cacheKey = `weather:${city}`;

    const cached = await DistributedCacheService.get<any>(cacheKey);
    if (cached) {
      this.stats.cachedResults++;
      return cached;
    }

    try {
      const startTime = Date.now();

      // Usar API OpenWeatherMap (gratuita)
      const apiKey = process.env.OPENWEATHER_API_KEY || 'demo';
      const response = await this.httpClient.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
      );

      const weatherData = {
        city: response.data.name,
        temperature: response.data.main.temp,
        description: response.data.weather[0].description,
        humidity: response.data.main.humidity,
        windSpeed: response.data.wind.speed,
        timestamp: Date.now(),
      };

      await DistributedCacheService.set(cacheKey, weatherData, 3600); // 1 hora

      const responseTime = Date.now() - startTime;
      this.stats.freshResults++;
      this.stats.totalResponseTime += responseTime;

      return weatherData;
    } catch (error) {
      console.error('[WebSearch] Error searching weather data:', error);
      this.stats.errors++;
      return null;
    }
  }

  /**
   * Buscar dados de CEP
   */
  static async searchCEPData(cep: string): Promise<any> {
    const cacheKey = `cep:${cep}`;

    const cached = await DistributedCacheService.get<any>(cacheKey);
    if (cached) {
      this.stats.cachedResults++;
      return cached;
    }

    try {
      const startTime = Date.now();

      // Usar API ViaCEP (gratuita)
      const response = await this.httpClient.get(`https://viacep.com.br/ws/${cep}/json/`);

      if (response.data.erro) {
        throw new Error('CEP not found');
      }

      const cepData = {
        cep: response.data.cep,
        address: response.data.logradouro,
        neighborhood: response.data.bairro,
        city: response.data.localidade,
        state: response.data.uf,
        timestamp: Date.now(),
      };

      await DistributedCacheService.set(cacheKey, cepData, this.CACHE_TTL);

      const responseTime = Date.now() - startTime;
      this.stats.freshResults++;
      this.stats.totalResponseTime += responseTime;

      return cepData;
    } catch (error) {
      console.error('[WebSearch] Error searching CEP data:', error);
      this.stats.errors++;
      return null;
    }
  }

  /**
   * Buscar dados de taxa de câmbio
   */
  static async searchExchangeRates(): Promise<any> {
    const cacheKey = 'exchange:rates';

    const cached = await DistributedCacheService.get<any>(cacheKey);
    if (cached) {
      this.stats.cachedResults++;
      return cached;
    }

    try {
      const startTime = Date.now();

      // Usar API ExchangeRate-API (gratuita)
      const response = await this.httpClient.get(
        'https://api.exchangerate-api.com/v4/latest/BRL'
      );

      const rates = {
        baseCurrency: 'BRL',
        rates: {
          USD: response.data.rates.USD,
          EUR: response.data.rates.EUR,
          GBP: response.data.rates.GBP,
          JPY: response.data.rates.JPY,
        },
        timestamp: Date.now(),
      };

      await DistributedCacheService.set(cacheKey, rates, 3600); // 1 hora

      const responseTime = Date.now() - startTime;
      this.stats.freshResults++;
      this.stats.totalResponseTime += responseTime;

      return rates;
    } catch (error) {
      console.error('[WebSearch] Error searching exchange rates:', error);
      this.stats.errors++;
      return null;
    }
  }

  /**
   * Scrape de página web genérica - OTIMIZADO FASE 1
   */
  static async scrapeWebPage(url: string): Promise<ScrapedData | null> {
    const cacheKey = `scrape:${url}`;

    // FASE 1: Cache-First
    const cached = await DistributedCacheService.get<ScrapedData>(cacheKey);
    if (cached && typeof cached === 'object' && 'url' in cached) {
      this.stats.cachedResults++;
      return cached;
    }

    try {
      const startTime = Date.now();

      const response = await this.httpClient.get(url);
      const $ = cheerio.load(response.data);

      // Extrair título
      const title = $('title').text() || $('h1').first().text();

      // Extrair conteúdo principal
      const content = $('main, article, .content, body')
        .text()
        .substring(0, 5000); // Limitar a 5000 caracteres

      // Extrair metadados
      const metadata: Record<string, string> = {};
      $('meta').each((_, element) => {
        const name = $(element).attr('name') || $(element).attr('property');
        const content = $(element).attr('content');
        if (name && content) {
          metadata[name] = content;
        }
      });

      const scrapedData: ScrapedData = {
        url,
        title,
        content,
        metadata,
        timestamp: Date.now(),
      };

      await DistributedCacheService.set(cacheKey, scrapedData, 86400); // 24 horas

      const responseTime = Date.now() - startTime;
      this.stats.freshResults++;
      this.stats.totalResponseTime += responseTime;

      return scrapedData;
    } catch (error) {
      console.error('[WebSearch] Error scraping web page:', error);
      this.stats.errors++;
      return null;
    }
  }

  /**
   * Buscar múltiplas fontes em paralelo - OTIMIZADO FASE 1
   * Paraleliza buscas com timeout agressivo (2s por fonte)
   */
  static async searchMultipleSources(queries: string[], maxParallel: number = 5): Promise<Map<string, any>> {
    const results = new Map<string, any>();
    const QUICK_TIMEOUT = 2000; // 2s timeout agressivo

    // Função com timeout
    const searchWithTimeout = async (query: string): Promise<{ query: string; result: any }> => {
      return Promise.race([
        (async () => {
          try {
            const queryWithDate = `${query} 2026`;
            const result = await this.scrapeWebPage(queryWithDate);
            return { query, result };
          } catch (error) {
            console.error(`[WebSearch] Error searching ${query}:`, error);
            return { query, result: null };
          }
        })(),
        new Promise<{ query: string; result: null }>((resolve) => {
          setTimeout(() => {
            console.warn(`[WebSearch] Timeout searching ${query} (>2s)`);
            resolve({ query, result: null });
          }, QUICK_TIMEOUT);
        }),
      ]);
    };

    // Executar em paralelo com limite
    const promises = queries.slice(0, maxParallel).map((query) => searchWithTimeout(query));
    const searchResults = await Promise.allSettled(promises);

    for (const result of searchResults) {
      if (result.status === 'fulfilled') {
        const { query, result: searchResult } = result.value;
        results.set(query, searchResult);
      }
    }

    return results;
  }

  /**
   * Validar fonte de dados
   */
  static async validateSource(url: string): Promise<boolean> {
    try {
      const response = await this.httpClient.head(url, { timeout: 3000 });
      return response.status === 200;
    } catch (error) {
      console.error('[WebSearch] Error validating source:', error);
      return false;
    }
  }

  /**
   * Obter estatísticas
   */
  static getStats(): SearchStats {
    const total = this.stats.totalSearches || 1;
    return {
      totalSearches: this.stats.totalSearches,
      cachedResults: this.stats.cachedResults,
      freshResults: this.stats.freshResults,
      avgResponseTime: this.stats.totalResponseTime / (this.stats.freshResults || 1),
      errorRate: this.stats.errors / total,
    };
  }

  /**
   * Resetar estatísticas
   */
  static resetStats(): void {
    this.stats = {
      totalSearches: 0,
      cachedResults: 0,
      freshResults: 0,
      totalResponseTime: 0,
      errors: 0,
    };
  }

  /**
   * Buscar com fallback para dados internos
   */
  static async searchWithFallback(
    query: string,
    fallbackFn: () => Promise<any>
  ): Promise<any> {
    try {
      // Tentar busca web
      const result = await this.scrapeWebPage(query);
      if (result) {
        return result;
      }
    } catch (error) {
      console.warn('[WebSearch] Web search failed, using fallback');
    }

    // Fallback para dados internos
    return await fallbackFn();
  }
}
