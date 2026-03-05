/**
 * Serviço de Benchmarks e Validação de Paridade
 * Testa velocidade, throughput, acurácia e escalabilidade
 */

export interface BenchmarkResult {
  name: string;
  duration: number;
  throughput: number;
  latency: {
    min: number;
    max: number;
    avg: number;
    p50: number;
    p95: number;
    p99: number;
  };
  errors: number;
  success: boolean;
}

export interface ParityComparison {
  metric: string;
  cerebro: number;
  manus: number;
  difference: number;
  percentageDifference: number;
  status: 'parity' | 'better' | 'worse';
}

export class BenchmarkService {
  private static results: BenchmarkResult[] = [];

  /**
   * Benchmark de velocidade (latência)
   */
  static async benchmarkLatency(
    fn: () => Promise<any>,
    iterations: number = 1000
  ): Promise<BenchmarkResult> {
    const latencies: number[] = [];
    let errors = 0;

    const startTime = Date.now();

    for (let i = 0; i < iterations; i++) {
      try {
        const reqStart = Date.now();
        await fn();
        latencies.push(Date.now() - reqStart);
      } catch (error) {
        errors++;
      }
    }

    const duration = Date.now() - startTime;
    latencies.sort((a, b) => a - b);

    const result: BenchmarkResult = {
      name: 'Latency Benchmark',
      duration,
      throughput: (iterations / duration) * 1000,
      latency: {
        min: Math.min(...latencies),
        max: Math.max(...latencies),
        avg: latencies.reduce((a, b) => a + b, 0) / latencies.length,
        p50: latencies[Math.floor(latencies.length * 0.5)],
        p95: latencies[Math.floor(latencies.length * 0.95)],
        p99: latencies[Math.floor(latencies.length * 0.99)],
      },
      errors,
      success: errors === 0,
    };

    this.results.push(result);
    return result;
  }

  /**
   * Benchmark de throughput
   */
  static async benchmarkThroughput(
    fn: () => Promise<any>,
    durationSeconds: number = 10
  ): Promise<BenchmarkResult> {
    const startTime = Date.now();
    const endTime = startTime + durationSeconds * 1000;
    let count = 0;
    let errors = 0;
    const latencies: number[] = [];

    while (Date.now() < endTime) {
      try {
        const reqStart = Date.now();
        await fn();
        latencies.push(Date.now() - reqStart);
        count++;
      } catch (error) {
        errors++;
      }
    }

    const duration = Date.now() - startTime;
    latencies.sort((a, b) => a - b);

    const result: BenchmarkResult = {
      name: 'Throughput Benchmark',
      duration,
      throughput: (count / duration) * 1000,
      latency: {
        min: Math.min(...latencies),
        max: Math.max(...latencies),
        avg: latencies.reduce((a, b) => a + b, 0) / latencies.length,
        p50: latencies[Math.floor(latencies.length * 0.5)],
        p95: latencies[Math.floor(latencies.length * 0.95)],
        p99: latencies[Math.floor(latencies.length * 0.99)],
      },
      errors,
      success: errors === 0,
    };

    this.results.push(result);
    return result;
  }

  /**
   * Benchmark de acurácia
   */
  static async benchmarkAccuracy(
    predictions: Array<{ predicted: any; actual: any }>,
    tolerance: number = 0
  ): Promise<BenchmarkResult> {
    let correct = 0;
    let errors = 0;

    for (const { predicted, actual } of predictions) {
      try {
        if (JSON.stringify(predicted) === JSON.stringify(actual)) {
          correct++;
        }
      } catch (error) {
        errors++;
      }
    }

    const accuracy = correct / predictions.length;

    const result: BenchmarkResult = {
      name: 'Accuracy Benchmark',
      duration: 0,
      throughput: accuracy * 100,
      latency: {
        min: 0,
        max: 0,
        avg: accuracy,
        p50: accuracy,
        p95: accuracy,
        p99: accuracy,
      },
      errors,
      success: accuracy >= 0.9,
    };

    this.results.push(result);
    return result;
  }

  /**
   * Benchmark de escalabilidade
   */
  static async benchmarkScalability(
    fn: (concurrency: number) => Promise<any>,
    concurrencies: number[] = [1, 5, 10, 50, 100]
  ): Promise<BenchmarkResult[]> {
    const results: BenchmarkResult[] = [];

    for (const concurrency of concurrencies) {
      const startTime = Date.now();
      const promises: Promise<any>[] = [];

      for (let i = 0; i < concurrency; i++) {
        promises.push(fn(concurrency).catch(() => null));
      }

      await Promise.all(promises);
      const duration = Date.now() - startTime;

      results.push({
        name: `Scalability Benchmark (concurrency: ${concurrency})`,
        duration,
        throughput: (concurrency / duration) * 1000,
        latency: {
          min: 0,
          max: 0,
          avg: duration / concurrency,
          p50: 0,
          p95: 0,
          p99: 0,
        },
        errors: 0,
        success: true,
      });
    }

    this.results.push(...results);
    return results;
  }

  /**
   * Benchmark de confiabilidade (uptime)
   */
  static async benchmarkReliability(
    fn: () => Promise<any>,
    durationSeconds: number = 60
  ): Promise<BenchmarkResult> {
    const startTime = Date.now();
    const endTime = startTime + durationSeconds * 1000;
    let count = 0;
    let errors = 0;

    while (Date.now() < endTime) {
      try {
        await fn();
        count++;
      } catch (error) {
        errors++;
      }
    }

    const uptime = (count / (count + errors)) * 100;
    const duration = Date.now() - startTime;

    const result: BenchmarkResult = {
      name: 'Reliability Benchmark',
      duration,
      throughput: uptime,
      latency: {
        min: 0,
        max: 0,
        avg: uptime / 100,
        p50: uptime / 100,
        p95: uptime / 100,
        p99: uptime / 100,
      },
      errors,
      success: uptime >= 99.9,
    };

    this.results.push(result);
    return result;
  }

  /**
   * Comparar com Manus
   */
  static compareWithManus(cerebro: BenchmarkResult, manus: BenchmarkResult): ParityComparison[] {
    const comparisons: ParityComparison[] = [];

    // Latência média
    comparisons.push({
      metric: 'Average Latency (ms)',
      cerebro: cerebro.latency.avg,
      manus: manus.latency.avg,
      difference: cerebro.latency.avg - manus.latency.avg,
      percentageDifference: ((cerebro.latency.avg - manus.latency.avg) / manus.latency.avg) * 100,
      status: cerebro.latency.avg <= manus.latency.avg * 1.1 ? 'parity' : 'worse',
    });

    // Throughput
    comparisons.push({
      metric: 'Throughput (req/s)',
      cerebro: cerebro.throughput,
      manus: manus.throughput,
      difference: cerebro.throughput - manus.throughput,
      percentageDifference: ((cerebro.throughput - manus.throughput) / manus.throughput) * 100,
      status: cerebro.throughput >= manus.throughput * 0.9 ? 'parity' : 'worse',
    });

    // P99 Latência
    comparisons.push({
      metric: 'P99 Latency (ms)',
      cerebro: cerebro.latency.p99,
      manus: manus.latency.p99,
      difference: cerebro.latency.p99 - manus.latency.p99,
      percentageDifference: ((cerebro.latency.p99 - manus.latency.p99) / manus.latency.p99) * 100,
      status: cerebro.latency.p99 <= manus.latency.p99 * 1.2 ? 'parity' : 'worse',
    });

    return comparisons;
  }

  /**
   * Gerar relatório de paridade
   */
  static generateParityReport(): {
    parityPercentage: number;
    status: 'achieved' | 'in-progress' | 'failed';
    recommendations: string[];
  } {
    if (this.results.length === 0) {
      return {
        parityPercentage: 0,
        status: 'failed',
        recommendations: ['Execute benchmarks first'],
      };
    }

    const successfulBenchmarks = this.results.filter((r) => r.success).length;
    const parityPercentage = (successfulBenchmarks / this.results.length) * 100;

    const recommendations: string[] = [];

    // Analisar resultados
    for (const result of this.results) {
      if (!result.success) {
        if (result.name.includes('Latency')) {
          recommendations.push('Optimize latency - consider caching or query optimization');
        } else if (result.name.includes('Throughput')) {
          recommendations.push('Increase throughput - add more workers or optimize concurrency');
        } else if (result.name.includes('Accuracy')) {
          recommendations.push('Improve accuracy - review model training and validation');
        } else if (result.name.includes('Reliability')) {
          recommendations.push('Improve reliability - add error handling and retry logic');
        }
      }
    }

    return {
      parityPercentage,
      status: parityPercentage >= 95 ? 'achieved' : parityPercentage >= 80 ? 'in-progress' : 'failed',
      recommendations,
    };
  }

  /**
   * Obter todos os resultados
   */
  static getResults(): BenchmarkResult[] {
    return this.results;
  }

  /**
   * Limpar resultados
   */
  static clearResults(): void {
    this.results = [];
  }

  /**
   * Exportar resultados em JSON
   */
  static exportResults(): string {
    return JSON.stringify(
      {
        timestamp: new Date().toISOString(),
        results: this.results,
        summary: this.generateParityReport(),
      },
      null,
      2
    );
  }
}
