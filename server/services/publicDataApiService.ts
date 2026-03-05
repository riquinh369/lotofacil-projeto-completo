import axios, { AxiosInstance } from 'axios';

export interface WeatherData {
  city: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  timestamp: number;
}

export interface ExchangeRateData {
  from: string;
  to: string;
  rate: number;
  timestamp: number;
  source: string;
}

export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  category: string;
}

export interface PublicDataResult {
  type: 'weather' | 'exchange' | 'news' | 'crypto';
  data: any;
  timestamp: number;
  source: string;
  cached: boolean;
}

/**
 * Serviço de Integração com APIs de Dados Públicas
 * Integra clima, câmbio, notícias e criptomoedas
 */
export class PublicDataApiService {
  private static httpClient: AxiosInstance;
  private static cache = new Map<string, { data: any; timestamp: number }>();
  private static readonly CACHE_TTL = 3600000; // 1 hora
  private static readonly REQUEST_TIMEOUT = 5000;

  static {
    this.httpClient = axios.create({
      timeout: this.REQUEST_TIMEOUT,
      headers: {
        'User-Agent': 'Lotofacil-IA/1.0',
      },
    });
  }

  /**
   * Obter dados de clima
   */
  static async getWeather(city: string): Promise<WeatherData> {
    try {
      const cacheKey = `weather:${city}`;
      const cached = this.getFromCache(cacheKey);

      if (cached) {
        return { ...cached, timestamp: Date.now() };
      }

      // Usar Open-Meteo (sem API key necessária)
      const response = await this.httpClient.get(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`
      );

      if (response.data.results && response.data.results.length > 0) {
        const location = response.data.results[0];
        const weatherResponse = await this.httpClient.get(
          `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
        );

        const current = weatherResponse.data.current;
        const weatherData: WeatherData = {
          city,
          temperature: Math.round(current.temperature_2m),
          condition: this.getWeatherCondition(current.weather_code),
          humidity: current.relative_humidity_2m,
          windSpeed: Math.round(current.wind_speed_10m),
          timestamp: Date.now(),
        };

        this.setCache(cacheKey, weatherData);
        return weatherData;
      }

      throw new Error(`Cidade não encontrada: ${city}`);
    } catch (error) {
      console.error('[Public Data API] Erro ao obter clima:', error);
      throw error;
    }
  }

  /**
   * Obter taxa de câmbio
   */
  static async getExchangeRate(from: string, to: string): Promise<ExchangeRateData> {
    try {
      const cacheKey = `exchange:${from}:${to}`;
      const cached = this.getFromCache(cacheKey);

      if (cached) {
        return cached;
      }

      // Usar ExchangeRate-API (free tier)
      const response = await this.httpClient.get(
        `https://api.exchangerate-api.com/v4/latest/${from}`
      );

      const rate = response.data.rates[to];

      if (!rate) {
        throw new Error(`Taxa de câmbio não encontrada para ${from} -> ${to}`);
      }

      const exchangeData: ExchangeRateData = {
        from,
        to,
        rate,
        timestamp: Date.now(),
        source: 'exchangerate-api.com',
      };

      this.setCache(cacheKey, exchangeData);
      return exchangeData;
    } catch (error) {
      console.error('[Public Data API] Erro ao obter taxa de câmbio:', error);
      throw error;
    }
  }

  /**
   * Buscar notícias
   */
  static async getNews(
    query: string,
    category?: string,
    limit: number = 10
  ): Promise<NewsArticle[]> {
    try {
      const cacheKey = `news:${query}:${category || 'all'}`;
      const cached = this.getFromCache(cacheKey);

      if (cached) {
        return cached;
      }

      // Usar NewsAPI (free tier)
      const apiKey = process.env.NEWS_API_KEY || 'demo';
      let url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=publishedAt&language=pt&pageSize=${limit}`;

      if (category) {
        url = `https://newsapi.org/v2/top-headlines?category=${category}&language=pt&pageSize=${limit}`;
      }

      const response = await this.httpClient.get(url, {
        headers: {
          'X-Api-Key': apiKey,
        },
      });

      const articles: NewsArticle[] = (response.data.articles || []).map(
        (article: any) => ({
          title: article.title,
          description: article.description,
          url: article.url,
          source: article.source.name,
          publishedAt: article.publishedAt,
          category: category || 'geral',
        })
      );

      this.setCache(cacheKey, articles);
      return articles;
    } catch (error) {
      console.error('[Public Data API] Erro ao obter notícias:', error);
      // Retornar array vazio em caso de erro
      return [];
    }
  }

  /**
   * Obter dados de criptomoedas
   */
  static async getCryptoData(symbol: string = 'BTC'): Promise<any> {
    try {
      const cacheKey = `crypto:${symbol}`;
      const cached = this.getFromCache(cacheKey);

      if (cached) {
        return cached;
      }

      // Usar CoinGecko (sem API key necessária)
      const response = await this.httpClient.get(
        `https://api.coingecko.com/api/v3/simple/price?ids=${symbol.toLowerCase()}&vs_currencies=brl,usd&include_market_cap=true&include_24hr_vol=true`
      );

      const data = {
        symbol,
        priceUSD: response.data[symbol.toLowerCase()]?.usd || 0,
        priceBRL: response.data[symbol.toLowerCase()]?.brl || 0,
        marketCap: response.data[symbol.toLowerCase()]?.usd_market_cap || 0,
        volume24h: response.data[symbol.toLowerCase()]?.usd_24h_vol || 0,
        timestamp: Date.now(),
      };

      this.setCache(cacheKey, data);
      return data;
    } catch (error) {
      console.error('[Public Data API] Erro ao obter dados de cripto:', error);
      throw error;
    }
  }

  /**
   * Buscar múltiplos dados em paralelo
   */
  static async getMultipleData(requests: Array<{
    type: 'weather' | 'exchange' | 'news' | 'crypto';
    params: any;
  }>): Promise<PublicDataResult[]> {
    try {
      const results = await Promise.allSettled(
        requests.map(async (req) => {
          let data;
          let source = '';

          switch (req.type) {
            case 'weather':
              data = await this.getWeather(req.params.city);
              source = 'open-meteo.com';
              break;
            case 'exchange':
              data = await this.getExchangeRate(req.params.from, req.params.to);
              source = 'exchangerate-api.com';
              break;
            case 'news':
              data = await this.getNews(
                req.params.query,
                req.params.category,
                req.params.limit
              );
              source = 'newsapi.org';
              break;
            case 'crypto':
              data = await this.getCryptoData(req.params.symbol);
              source = 'coingecko.com';
              break;
          }

          return {
            type: req.type,
            data,
            timestamp: Date.now(),
            source,
            cached: this.isInCache(`${req.type}:${JSON.stringify(req.params)}`),
          };
        })
      );

      return results
        .filter((r) => r.status === 'fulfilled')
        .map((r) => (r as PromiseFulfilledResult<PublicDataResult>).value);
    } catch (error) {
      console.error('[Public Data API] Erro ao obter múltiplos dados:', error);
      throw error;
    }
  }

  /**
   * Métodos auxiliares de cache
   */
  private static getFromCache(key: string): any {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  private static setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private static isInCache(key: string): boolean {
    const cached = this.cache.get(key);
    return cached ? Date.now() - cached.timestamp < this.CACHE_TTL : false;
  }

  /**
   * Converter código de clima para descrição
   */
  private static getWeatherCondition(code: number): string {
    const conditions: Record<number, string> = {
      0: 'Céu limpo',
      1: 'Parcialmente nublado',
      2: 'Nublado',
      3: 'Encoberto',
      45: 'Névoa',
      48: 'Névoa com geada',
      51: 'Chuva leve',
      53: 'Chuva moderada',
      55: 'Chuva forte',
      61: 'Chuva',
      63: 'Chuva forte',
      65: 'Chuva muito forte',
      71: 'Neve leve',
      73: 'Neve',
      75: 'Neve forte',
      77: 'Grãos de neve',
      80: 'Chuva leve',
      81: 'Chuva',
      82: 'Chuva forte',
      85: 'Neve leve',
      86: 'Neve forte',
      95: 'Tempestade',
      96: 'Tempestade com granizo leve',
      99: 'Tempestade com granizo forte',
    };

    return conditions[code] || 'Desconhecido';
  }
}
