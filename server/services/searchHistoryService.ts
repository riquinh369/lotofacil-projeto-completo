// Serviço de histórico de pesquisas web

export interface SearchHistoryRecord {
  id: number;
  userId: number;
  query: string;
  results: Array<{
    title: string;
    url: string;
    description: string;
    source: string;
  }>;
  resultCount: number;
  searchType: 'web' | 'news' | 'data' | 'deep';
  responseTime: number;
  timestamp: number;
  cached: boolean;
}

export interface SearchStats {
  totalSearches: number;
  cachedSearches: number;
  avgResponseTime: number;
  mostSearchedTerms: Array<{ term: string; count: number }>;
  searchByType: Record<string, number>;
}

/**
 * Serviço de Histórico de Pesquisas Web
 * Rastreia e gerencia histórico de buscas com cache
 */
export class SearchHistoryService {
  private static readonly MAX_HISTORY_RECORDS = 1000;
  private static readonly CACHE_TTL = 604800; // 7 dias
  private static readonly MAX_CACHED_RESULTS = 100;

  /**
   * Registrar nova pesquisa no histórico
   */
  static async recordSearch(
    userId: number,
    query: string,
    results: Array<{
      title: string;
      url: string;
      description: string;
      source: string;
    }>,
    searchType: 'web' | 'news' | 'data' | 'deep' = 'web',
    responseTime: number = 0,
    cached: boolean = false
  ): Promise<SearchHistoryRecord> {
    try {
      const timestamp = Date.now();

      // Limitar tamanho do histórico
      await this.cleanupOldRecords(userId);

      // Armazenar no banco de dados (simulado)
      const record: SearchHistoryRecord = {
        id: Math.floor(Math.random() * 1000000),
        userId,
        query,
        results: results.slice(0, this.MAX_CACHED_RESULTS),
        resultCount: results.length,
        searchType,
        responseTime,
        timestamp,
        cached,
      };

      console.log(`[Search History] Pesquisa registrada: "${query}" (${searchType})`);

      return record;
    } catch (error) {
      console.error('[Search History] Erro ao registrar pesquisa:', error);
      throw error;
    }
  }

  /**
   * Obter histórico de pesquisas do usuário
   */
  static async getSearchHistory(
    userId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<{
    records: SearchHistoryRecord[];
    total: number;
  }> {
    try {
      // Simulando banco de dados
      const allRecords: SearchHistoryRecord[] = [];

      // Retornar registros paginados
      return {
        records: allRecords.slice(offset, offset + limit),
        total: allRecords.length,
      };
    } catch (error) {
      console.error('[Search History] Erro ao obter histórico:', error);
      throw error;
    }
  }

  /**
   * Obter pesquisas recentes
   */
  static async getRecentSearches(
    userId: number,
    limit: number = 20
  ): Promise<SearchHistoryRecord[]> {
    try {
      const history = await this.getSearchHistory(userId, limit, 0);
      return history.records;
    } catch (error) {
      console.error('[Search History] Erro ao obter pesquisas recentes:', error);
      throw error;
    }
  }

  /**
   * Obter pesquisas por tipo
   */
  static async getSearchesByType(
    userId: number,
    searchType: 'web' | 'news' | 'data' | 'deep',
    limit: number = 20
  ): Promise<SearchHistoryRecord[]> {
    try {
      const history = await this.getSearchHistory(userId, 1000, 0);
      return history.records
        .filter((r) => r.searchType === searchType)
        .slice(0, limit);
    } catch (error) {
      console.error('[Search History] Erro ao obter pesquisas por tipo:', error);
      throw error;
    }
  }

  /**
   * Buscar no histórico
   */
  static async searchHistory(
    userId: number,
    query: string,
    limit: number = 20
  ): Promise<SearchHistoryRecord[]> {
    try {
      const history = await this.getSearchHistory(userId, 1000, 0);
      const lowerQuery = query.toLowerCase();

      return history.records
        .filter(
          (r) =>
            r.query.toLowerCase().includes(lowerQuery) ||
            r.results.some((result) =>
              result.title.toLowerCase().includes(lowerQuery)
            )
        )
        .slice(0, limit);
    } catch (error) {
      console.error('[Search History] Erro ao buscar no histórico:', error);
      throw error;
    }
  }

  /**
   * Obter estatísticas de pesquisa
   */
  static async getSearchStats(userId: number): Promise<SearchStats> {
    try {
      const history = await this.getSearchHistory(userId, 1000, 0);

      // Contar pesquisas em cache
      const cachedSearches = history.records.filter((r) => r.cached).length;

      // Calcular tempo médio de resposta
      const avgResponseTime =
        history.records.length > 0
          ? history.records.reduce((sum, r) => sum + r.responseTime, 0) /
            history.records.length
          : 0;

      // Encontrar termos mais pesquisados
      const termCounts = new Map<string, number>();
      history.records.forEach((r) => {
        const count = termCounts.get(r.query) || 0;
        termCounts.set(r.query, count + 1);
      });

      const mostSearchedTerms = Array.from(termCounts.entries())
        .map(([term, count]) => ({ term, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Contar por tipo
      const searchByType: Record<string, number> = {
        web: 0,
        news: 0,
        data: 0,
        deep: 0,
      };

      history.records.forEach((r) => {
        searchByType[r.searchType]++;
      });

      return {
        totalSearches: history.total,
        cachedSearches,
        avgResponseTime,
        mostSearchedTerms,
        searchByType,
      };
    } catch (error) {
      console.error('[Search History] Erro ao obter estatísticas:', error);
      throw error;
    }
  }

  /**
   * Limpar histórico antigo
   */
  static async cleanupOldRecords(userId: number): Promise<void> {
    try {
      const history = await this.getSearchHistory(userId, 10000, 0);

      if (history.total > this.MAX_HISTORY_RECORDS) {
        // Manter apenas os registros mais recentes
        const recordsToKeep = history.total - this.MAX_HISTORY_RECORDS;
        console.log(
          `[Search History] Limpando ${recordsToKeep} registros antigos`
        );
      }
    } catch (error) {
      console.error('[Search History] Erro ao limpar registros antigos:', error);
    }
  }

  /**
   * Deletar pesquisa específica
   */
  static async deleteSearch(userId: number, searchId: number): Promise<void> {
    try {
      console.log(`[Search History] Deletando pesquisa ${searchId}`);
    } catch (error) {
      console.error('[Search History] Erro ao deletar pesquisa:', error);
      throw error;
    }
  }

  /**
   * Limpar todo o histórico
   */
  static async clearHistory(userId: number): Promise<void> {
    try {
      console.log(`[Search History] Limpando todo o histórico do usuário`);
    } catch (error) {
      console.error('[Search History] Erro ao limpar histórico:', error);
      throw error;
    }
  }

  /**
   * Exportar histórico
   */
  static async exportHistory(
    userId: number,
    format: 'json' | 'csv' = 'json'
  ): Promise<string> {
    try {
      const history = await this.getSearchHistory(userId, 10000, 0);

      if (format === 'json') {
        return JSON.stringify(history.records, null, 2);
      } else {
        // Formato CSV
        const headers = [
          'Data',
          'Tipo',
          'Query',
          'Resultados',
          'Tempo (ms)',
          'Cache',
        ];
        const rows = history.records.map((r) => [
          new Date(r.timestamp).toISOString(),
          r.searchType,
          r.query,
          r.resultCount,
          r.responseTime,
          r.cached ? 'Sim' : 'Não',
        ]);

        return [headers, ...rows].map((row) => row.join(',')).join('\n');
      }
    } catch (error) {
      console.error('[Search History] Erro ao exportar histórico:', error);
      throw error;
    }
  }
}
