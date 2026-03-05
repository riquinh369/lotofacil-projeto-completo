import axios, { AxiosError, AxiosRequestConfig } from 'axios';

export interface HttpRequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  headers?: Record<string, string>;
  data?: any;
  params?: Record<string, any>;
  timeout?: number;
  retries?: number;
}

export interface HttpResponse {
  status: number;
  statusText: string;
  headers: Record<string, any>;
  data: any;
  duration: number;
}

export class AIHttpClientService {
  private static readonly DEFAULT_TIMEOUT = 30000;
  private static readonly DEFAULT_RETRIES = 3;
  private static readonly RATE_LIMIT_DELAY = 1000;
  private static requestLog: Array<{
    url: string;
    method: string;
    timestamp: number;
    duration: number;
    status: number;
  }> = [];

  /**
   * Fazer requisição HTTP com tratamento de erros e retry
   */
  static async makeRequest(config: HttpRequestConfig): Promise<HttpResponse> {
    const startTime = Date.now();
    const timeout = config.timeout || this.DEFAULT_TIMEOUT;
    const retries = config.retries || this.DEFAULT_RETRIES;

    let lastError: AxiosError | null = null;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const axiosConfig: AxiosRequestConfig = {
          method: config.method,
          url: config.url,
          headers: config.headers,
          data: config.data,
          params: config.params,
          timeout,
        };

        const response = await axios(axiosConfig);
        const duration = Date.now() - startTime;

        this.logRequest(config.url, config.method, duration, response.status);

        return {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
          data: response.data,
          duration,
        };
      } catch (error) {
        lastError = error as AxiosError;

        if (attempt < retries) {
          // Aguardar antes de retry com backoff exponencial
          await new Promise((resolve) =>
            setTimeout(resolve, this.RATE_LIMIT_DELAY * Math.pow(2, attempt))
          );
        }
      }
    }

    throw new Error(
      `HTTP request failed after ${retries + 1} attempts: ${lastError?.message}`
    );
  }

  /**
   * GET request
   */
  static async get(
    url: string,
    headers?: Record<string, string>,
    timeout?: number
  ): Promise<HttpResponse> {
    return this.makeRequest({
      method: 'GET',
      url,
      headers,
      timeout,
    });
  }

  /**
   * POST request
   */
  static async post(
    url: string,
    data: any,
    headers?: Record<string, string>,
    timeout?: number
  ): Promise<HttpResponse> {
    return this.makeRequest({
      method: 'POST',
      url,
      data,
      headers,
      timeout,
    });
  }

  /**
   * PUT request
   */
  static async put(
    url: string,
    data: any,
    headers?: Record<string, string>,
    timeout?: number
  ): Promise<HttpResponse> {
    return this.makeRequest({
      method: 'PUT',
      url,
      data,
      headers,
      timeout,
    });
  }

  /**
   * DELETE request
   */
  static async delete(
    url: string,
    headers?: Record<string, string>,
    timeout?: number
  ): Promise<HttpResponse> {
    return this.makeRequest({
      method: 'DELETE',
      url,
      headers,
      timeout,
    });
  }

  /**
   * PATCH request
   */
  static async patch(
    url: string,
    data: any,
    headers?: Record<string, string>,
    timeout?: number
  ): Promise<HttpResponse> {
    return this.makeRequest({
      method: 'PATCH',
      url,
      data,
      headers,
      timeout,
    });
  }

  /**
   * Fazer múltiplas requisições em paralelo
   */
  static async batchRequests(
    requests: HttpRequestConfig[]
  ): Promise<HttpResponse[]> {
    return Promise.all(requests.map((req) => this.makeRequest(req)));
  }

  /**
   * Fazer requisições sequenciais
   */
  static async sequentialRequests(
    requests: HttpRequestConfig[]
  ): Promise<HttpResponse[]> {
    const results: HttpResponse[] = [];

    for (const req of requests) {
      results.push(await this.makeRequest(req));
    }

    return results;
  }

  /**
   * Obter histórico de requisições
   */
  static getRequestLog(): typeof AIHttpClientService.requestLog {
    return this.requestLog;
  }

  /**
   * Limpar histórico de requisições
   */
  static clearRequestLog(): void {
    this.requestLog = [];
  }

  /**
   * Obter estatísticas de requisições
   */
  static getStatistics() {
    const totalRequests = this.requestLog.length;
    const successRequests = this.requestLog.filter(
      (r) => r.status >= 200 && r.status < 300
    ).length;
    const failedRequests = totalRequests - successRequests;
    const avgDuration =
      totalRequests > 0
        ? this.requestLog.reduce((sum, r) => sum + r.duration, 0) / totalRequests
        : 0;

    return {
      totalRequests,
      successRequests,
      failedRequests,
      successRate: totalRequests > 0 ? (successRequests / totalRequests) * 100 : 0,
      avgDuration,
    };
  }

  /**
   * Log de requisição
   */
  private static logRequest(
    url: string,
    method: string,
    duration: number,
    status: number
  ): void {
    this.requestLog.push({
      url,
      method,
      timestamp: Date.now(),
      duration,
      status,
    });

    // Manter apenas últimas 1000 requisições
    if (this.requestLog.length > 1000) {
      this.requestLog = this.requestLog.slice(-1000);
    }
  }
}
