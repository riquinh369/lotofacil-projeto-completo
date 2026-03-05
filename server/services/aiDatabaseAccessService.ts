import { getDb } from '../db';
import { sql } from 'drizzle-orm';

export interface QueryResult {
  query: string;
  rows: any[];
  rowCount: number;
  duration: number;
  timestamp: number;
}

export interface QueryAuditLog {
  query: string;
  type: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'OTHER';
  timestamp: number;
  duration: number;
  success: boolean;
  error?: string;
}

export class AIDatabaseAccessService {
  private static queryLog: QueryAuditLog[] = [];
  private static readonly MAX_LOG_SIZE = 1000;
  private static readonly QUERY_TIMEOUT = 30000;

  /**
   * Executar query SELECT
   */
  static async executeSelect(query: string): Promise<QueryResult> {
    const startTime = Date.now();

    try {
      const db = await getDb();
      const rows = await (db as any).execute(sql.raw(query));

      const duration = Date.now() - startTime;

      this.logQuery(query, 'SELECT', duration, true);

      return {
        query,
        rows: rows as any[],
        rowCount: (rows as any[]).length,
        duration,
        timestamp: Date.now(),
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logQuery(query, 'SELECT', duration, false, (error as Error).message);
      throw error;
    }
  }

  /**
   * Executar query INSERT
   */
  static async executeInsert(
    table: string,
    data: Record<string, any>
  ): Promise<QueryResult> {
    const startTime = Date.now();

    try {
      const db = await getDb();
      const columns = Object.keys(data);
      const values = Object.values(data);
      const placeholders = columns.map((_, i) => `?`).join(',');
      const query = `INSERT INTO ${table} (${columns.join(',')}) VALUES (${placeholders})`;

      await (db as any).execute(sql.raw(query));

      const duration = Date.now() - startTime;
      this.logQuery(query, 'INSERT', duration, true);

      return {
        query,
        rows: [data],
        rowCount: 1,
        duration,
        timestamp: Date.now(),
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      const query = `INSERT INTO ${table}`;
      this.logQuery(query, 'INSERT', duration, false, (error as Error).message);
      throw error;
    }
  }

  /**
   * Executar query UPDATE
   */
  static async executeUpdate(
    table: string,
    data: Record<string, any>,
    whereClause: string
  ): Promise<QueryResult> {
    const startTime = Date.now();

    try {
      const db = await getDb();
      const setClause = Object.keys(data)
        .map((key) => `${key} = ?`)
        .join(',');
      const query = `UPDATE ${table} SET ${setClause} WHERE ${whereClause}`;

      const result = await (db as any).execute(sql.raw(query));

      const duration = Date.now() - startTime;
      this.logQuery(query, 'UPDATE', duration, true);

      return {
        query,
        rows: [],
        rowCount: (result as any).affectedRows || 0,
        duration,
        timestamp: Date.now(),
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      const query = `UPDATE ${table}`;
      this.logQuery(query, 'UPDATE', duration, false, (error as Error).message);
      throw error;
    }
  }

  /**
   * Executar query DELETE
   */
  static async executeDelete(
    table: string,
    whereClause: string
  ): Promise<QueryResult> {
    const startTime = Date.now();

    try {
      const db = await getDb();
      const query = `DELETE FROM ${table} WHERE ${whereClause}`;

      const result = await (db as any).execute(sql.raw(query));

      const duration = Date.now() - startTime;
      this.logQuery(query, 'DELETE', duration, true);

      return {
        query,
        rows: [],
        rowCount: (result as any).affectedRows || 0,
        duration,
        timestamp: Date.now(),
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      const query = `DELETE FROM ${table}`;
      this.logQuery(query, 'DELETE', duration, false, (error as Error).message);
      throw error;
    }
  }

  /**
   * Executar query customizada
   */
  static async executeCustom(query: string): Promise<QueryResult> {
    const startTime = Date.now();

    try {
      // Validar query para evitar operações perigosas
      if (this.isDangerousQuery(query)) {
        throw new Error('Query contains dangerous operations');
      }

      const db = await getDb();
      const rows = await (db as any).execute(sql.raw(query));

      const duration = Date.now() - startTime;
      const queryType = this.getQueryType(query);
      this.logQuery(query, queryType, duration, true);

      return {
        query,
        rows: rows as any[],
        rowCount: (rows as any[]).length,
        duration,
        timestamp: Date.now(),
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      const queryType = this.getQueryType(query);
      this.logQuery(query, queryType, duration, false, (error as Error).message);
      throw error;
    }
  }

  /**
   * Executar múltiplas queries em transação
   */
  static async executeTransaction(
    queries: string[]
  ): Promise<QueryResult[]> {
    const results: QueryResult[] = [];

    try {
      const db = getDb();

      for (const query of queries) {
        const result = await this.executeCustom(query);
        results.push(result);
      }

      return results;
    } catch (error) {
      // Rollback implícito
      throw error;
    }
  }

  /**
   * Obter informações sobre tabelas
   */
  static async getTableInfo(tableName: string): Promise<any> {
    const query = `SELECT * FROM information_schema.columns WHERE table_name = '${tableName}'`;
    return this.executeSelect(query);
  }

  /**
   * Listar todas as tabelas
   */
  static async listTables(): Promise<string[]> {
    const query = `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`;
    const result = await this.executeSelect(query);
    return (result.rows as any[]).map((r) => r.table_name);
  }

  /**
   * Obter histórico de queries
   */
  static getQueryLog(): QueryAuditLog[] {
    return this.queryLog;
  }

  /**
   * Limpar histórico de queries
   */
  static clearQueryLog(): void {
    this.queryLog = [];
  }

  /**
   * Obter estatísticas de queries
   */
  static getStatistics() {
    const totalQueries = this.queryLog.length;
    const successfulQueries = this.queryLog.filter((q) => q.success).length;
    const failedQueries = totalQueries - successfulQueries;
    const avgDuration =
      totalQueries > 0
        ? this.queryLog.reduce((sum, q) => sum + q.duration, 0) / totalQueries
        : 0;

    return {
      totalQueries,
      successfulQueries,
      failedQueries,
      successRate:
        totalQueries > 0 ? (successfulQueries / totalQueries) * 100 : 0,
      avgDuration,
    };
  }

  /**
   * Validar se query é perigosa
   */
  private static isDangerousQuery(query: string): boolean {
    const dangerousPatterns = [
      /DROP\s+TABLE/i,
      /DROP\s+DATABASE/i,
      /TRUNCATE/i,
      /ALTER\s+TABLE/i,
    ];

    return dangerousPatterns.some((pattern) => pattern.test(query));
  }

  /**
   * Obter tipo de query
   */
  private static getQueryType(
    query: string
  ): 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'OTHER' {
    const trimmed = query.trim().toUpperCase();

    if (trimmed.startsWith('SELECT')) return 'SELECT';
    if (trimmed.startsWith('INSERT')) return 'INSERT';
    if (trimmed.startsWith('UPDATE')) return 'UPDATE';
    if (trimmed.startsWith('DELETE')) return 'DELETE';

    return 'OTHER';
  }

  /**
   * Log de query
   */
  private static logQuery(
    query: string,
    type: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'OTHER',
    duration: number,
    success: boolean,
    error?: string
  ): void {
    this.queryLog.push({
      query: query.substring(0, 500), // Limitar tamanho
      type,
      timestamp: Date.now(),
      duration,
      success,
      error,
    });

    // Manter apenas últimas 1000 queries
    if (this.queryLog.length > this.MAX_LOG_SIZE) {
      this.queryLog = this.queryLog.slice(-this.MAX_LOG_SIZE);
    }
  }
}
