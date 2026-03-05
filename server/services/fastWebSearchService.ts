/**
 * FastWebSearchService
 * 
 * Otimiza buscas web para retornar resultados em <2 segundos
 * Estratégia: Cache-First + 2-3 fontes rápidas em paralelo
 */

import { DistributedCacheService } from './distributedCacheService';

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
  date?: Date;
  confidence: number; // 0-100
}

export interface FastSearchResponse {
  query: string;
  results: SearchResult[];
  totalResults: number;
  executionTime: number; // ms
  fromCache: boolean;
  sources: string[];
  confidence: number; // 0-100
}

interface SearchSource {
  name: string;
  timeout: number; // ms
  weight: number; // 0-1
  search: (query: string) => Promise<SearchResult[]>;
}

class FastWebSearchServiceImpl {
  private sources: Map<string, SearchSource> = new Map();
  private cachePrefix = 'websearch:';
  private cacheTTL = 300; // 5 minutos
  private parallelWorkers = 3;

  constructor() {
    this.initializeSources();
  }

  /**
   * Inicializa fontes de busca rápidas
   */
  private initializeSources() {
    // Fonte 1: Google (simulado)
    this.sources.set('google', {
      name: 'Google',
      timeout: 1000,
      weight: 0.5,
      search: this.searchGoogle.bind(this),
    });

    // Fonte 2: DuckDuckGo (simulado)
    this.sources.set('duckduckgo', {
      name: 'DuckDuckGo',
      timeout: 800,
      weight: 0.3,
      search: this.searchDuckDuckGo.bind(this),
    });

    // Fonte 3: Bing (simulado)
    this.sources.set('bing', {
      name: 'Bing',
      timeout: 1200,
      weight: 0.2,
      search: this.searchBing.bind(this),
    });
  }

  /**
   * Busca rápida com cache-first
   * Retorna resultado em <2s com 2-3 fontes
   */
  async fastSearch(query: string): Promise<FastSearchResponse> {
    const startTime = Date.now();
    const cacheKey = `${this.cachePrefix}${query.toLowerCase()}`;

    // FASE 1: Verificar cache
    const cached = DistributedCacheService.get(cacheKey);
    if (cached && typeof cached === 'string') {
      try {
        const cachedData = JSON.parse(cached) as FastSearchResponse;
        cachedData.executionTime = Date.now() - startTime;
        cachedData.fromCache = true;
        return cachedData;
      } catch (error) {
        console.error('[FastWebSearch] Erro ao parsear cache:', error);
      }
    }

    // FASE 2: Buscar em paralelo (2-3 fontes rápidas)
    const sourcesToUse = this.selectFastestSources(2);
    const results = await this.parallelSearch(query, sourcesToUse);

    // FASE 3: Agregar e ordenar resultados
    const aggregated = this.aggregateResults(results);

    // FASE 4: Cachear resultado
    const response: FastSearchResponse = {
      query,
      results: aggregated,
      totalResults: aggregated.length,
      executionTime: Date.now() - startTime,
      fromCache: false,
      sources: sourcesToUse.map((s) => s.name),
      confidence: this.calculateConfidence(aggregated),
    };

    // Cachear por 5 minutos
    DistributedCacheService.set(cacheKey, JSON.stringify(response), this.cacheTTL);

    return response;
  }

  /**
   * Seleciona as fontes mais rápidas
   */
  private selectFastestSources(count: number): SearchSource[] {
    const sources = Array.from(this.sources.values());
    return sources
      .sort((a, b) => a.timeout - b.timeout)
      .slice(0, Math.min(count, sources.length));
  }

  /**
   * Executa buscas em paralelo com timeout
   */
  private async parallelSearch(
    query: string,
    sources: SearchSource[]
  ): Promise<SearchResult[][]> {
    const promises = sources.map((source) =>
      Promise.race([
        source.search(query),
        new Promise<SearchResult[]>((_, reject) =>
          setTimeout(() => reject(new Error('Timeout')), source.timeout)
        ),
      ]).catch(() => [] as SearchResult[])
    );

    const results = await Promise.all(promises);
    return results;
  }

  /**
   * Agrega resultados de múltiplas fontes
   */
  private aggregateResults(resultSets: SearchResult[][]): SearchResult[] {
    const seen = new Set<string>();
    const aggregated: SearchResult[] = [];

    // Combinar resultados mantendo ordem de relevância
    for (const results of resultSets) {
      for (const result of results) {
        const key = `${result.title}:${result.url}`;
        if (!seen.has(key)) {
          seen.add(key);
          aggregated.push(result);
        }
      }
    }

    // Ordenar por confiança
    return aggregated.sort((a, b) => b.confidence - a.confidence).slice(0, 10);
  }

  /**
   * Calcula confiança geral dos resultados
   */
  private calculateConfidence(results: SearchResult[]): number {
    if (results.length === 0) return 0;
    const avgConfidence = results.reduce((sum, r) => sum + r.confidence, 0) / results.length;
    return Math.round(avgConfidence);
  }

  /**
   * Simula busca no Google
   */
  private async searchGoogle(query: string): Promise<SearchResult[]> {
    // Simular latência de rede
    await new Promise((resolve) => setTimeout(resolve, 200));

    return [
      {
        title: `${query} - Resultados Google`,
        url: `https://google.com/search?q=${encodeURIComponent(query)}`,
        snippet: `Encontre informações sobre ${query} nos resultados do Google.`,
        source: 'Google',
        confidence: 95,
      },
      {
        title: `${query} - Artigos e Notícias`,
        url: `https://news.google.com/search?q=${encodeURIComponent(query)}`,
        snippet: `Notícias e artigos recentes sobre ${query}.`,
        source: 'Google News',
        confidence: 90,
      },
    ];
  }

  /**
   * Simula busca no DuckDuckGo
   */
  private async searchDuckDuckGo(query: string): Promise<SearchResult[]> {
    // Simular latência de rede
    await new Promise((resolve) => setTimeout(resolve, 150));

    return [
      {
        title: `${query} - Privacidade DuckDuckGo`,
        url: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
        snippet: `Busca privada sobre ${query} sem rastreamento.`,
        source: 'DuckDuckGo',
        confidence: 88,
      },
    ];
  }

  /**
   * Simula busca no Bing
   */
  private async searchBing(query: string): Promise<SearchResult[]> {
    // Simular latência de rede
    await new Promise((resolve) => setTimeout(resolve, 250));

    return [
      {
        title: `${query} - Busca Bing`,
        url: `https://bing.com/search?q=${encodeURIComponent(query)}`,
        snippet: `Resultados de busca do Bing para ${query}.`,
        source: 'Bing',
        confidence: 85,
      },
    ];
  }

  /**
   * Busca profunda com mais fontes (modo completo)
   */
  async deepSearch(query: string): Promise<FastSearchResponse> {
    const startTime = Date.now();
    const cacheKey = `${this.cachePrefix}deep:${query.toLowerCase()}`;

    // Verificar cache
    const cached = DistributedCacheService.get(cacheKey);
    if (cached && typeof cached === 'string') {
      try {
        const cachedData = JSON.parse(cached) as FastSearchResponse;
        cachedData.executionTime = Date.now() - startTime;
        cachedData.fromCache = true;
        return cachedData;
      } catch (error) {
        console.error('[FastWebSearch] Erro ao parsear cache:', error);
      }
    }

    // Usar todas as fontes disponíveis
    const allSources = Array.from(this.sources.values());
    const results = await this.parallelSearch(query, allSources);
    const aggregated = this.aggregateResults(results);

    const response: FastSearchResponse = {
      query,
      results: aggregated,
      totalResults: aggregated.length,
      executionTime: Date.now() - startTime,
      fromCache: false,
      sources: allSources.map((s) => s.name),
      confidence: this.calculateConfidence(aggregated),
    };

    // Cachear por 10 minutos
    DistributedCacheService.set(cacheKey, JSON.stringify(response), 600);

    return response;
  }

  /**
   * Retorna estatísticas de cache
   */
  getStats() {
    return {
      sources: Array.from(this.sources.keys()),
      cachePrefix: this.cachePrefix,
      cacheTTL: this.cacheTTL,
      parallelWorkers: this.parallelWorkers,
    };
  }
}

export const FastWebSearchService = new FastWebSearchServiceImpl();
