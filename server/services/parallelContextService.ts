export interface ContextAnalysis {
  period: string;
  startDate: Date;
  endDate: Date;
  numbers: number[];
  frequency: Record<number, number>;
  patterns: string[];
  confidence: number;
}

export interface ParallelAnalysisResult {
  shortTerm: ContextAnalysis;
  mediumTerm: ContextAnalysis;
  longTerm: ContextAnalysis;
  combinedInsights: string[];
  overallConfidence: number;
  processingTime: number;
}

export class ParallelContextService {
  static async analyzeMultipleContexts(
    allDraws: any[],
    recentDraws: any[]
  ): Promise<ParallelAnalysisResult> {
    const startTime = Date.now();

    try {
      // Executar análises em paralelo
      const [shortTermResult, mediumTermResult, longTermResult] = await Promise.all([
        this.analyzeShortTerm(recentDraws),
        this.analyzeMediumTerm(recentDraws),
        this.analyzeLongTerm(allDraws),
      ]);

      // Combinar insights
      const combinedInsights = this.combineInsights(
        shortTermResult,
        mediumTermResult,
        longTermResult
      );

      // Calcular confiança geral
      const overallConfidence =
        (shortTermResult.confidence + mediumTermResult.confidence + longTermResult.confidence) / 3;

      return {
        shortTerm: shortTermResult,
        mediumTerm: mediumTermResult,
        longTerm: longTermResult,
        combinedInsights,
        overallConfidence: Math.round(overallConfidence * 10000) / 100,
        processingTime: Date.now() - startTime,
      };
    } catch (error) {
      console.error('[ParallelContext] Erro na análise paralela:', error);
      throw new Error('Falha ao processar contextos em paralelo');
    }
  }

  private static async analyzeShortTerm(recentDraws: any[]): Promise<ContextAnalysis> {
    // Últimas 20 extrações
    const draws = recentDraws.slice(-20);
    const endDate = new Date();
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 60);

    const frequency: Record<number, number> = {};
    const allNumbers: number[] = [];

    draws.forEach((draw: any) => {
      (draw.numbers || []).forEach((num: number) => {
        frequency[num] = (frequency[num] || 0) + 1;
        allNumbers.push(num);
      });
    });

    const patterns = this.detectShortTermPatterns(draws, frequency);

    return {
      period: 'Curto Prazo',
      startDate,
      endDate,
      numbers: Array.from(new Set(allNumbers)),
      frequency,
      patterns,
      confidence: 0.88,
    };
  }

  private static async analyzeMediumTerm(recentDraws: any[]): Promise<ContextAnalysis> {
    // Últimas 100 extrações
    const draws = recentDraws.slice(-100);
    const endDate = new Date();
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 300);

    const frequency: Record<number, number> = {};
    const allNumbers: number[] = [];

    draws.forEach((draw: any) => {
      (draw.numbers || []).forEach((num: number) => {
        frequency[num] = (frequency[num] || 0) + 1;
        allNumbers.push(num);
      });
    });

    const patterns = this.detectMediumTermPatterns(draws, frequency);

    return {
      period: 'Médio Prazo',
      startDate,
      endDate,
      numbers: Array.from(new Set(allNumbers)),
      frequency,
      patterns,
      confidence: 0.85,
    };
  }

  private static async analyzeLongTerm(allDraws: any[]): Promise<ContextAnalysis> {
    // Todos os sorteios
    const draws = allDraws;
    const endDate = new Date();
    const startDate = new Date(endDate);
    startDate.setFullYear(startDate.getFullYear() - 5);

    const frequency: Record<number, number> = {};
    const allNumbers: number[] = [];

    draws.forEach((draw: any) => {
      (draw.numbers || []).forEach((num: number) => {
        frequency[num] = (frequency[num] || 0) + 1;
        allNumbers.push(num);
      });
    });

    const patterns = this.detectLongTermPatterns(draws, frequency);

    return {
      period: 'Longo Prazo',
      startDate,
      endDate,
      numbers: Array.from(new Set(allNumbers)),
      frequency,
      patterns,
      confidence: 0.82,
    };
  }

  private static detectShortTermPatterns(
    draws: any[],
    frequency: Record<number, number>
  ): string[] {
    const patterns: string[] = [];

    // Números mais frequentes
    const sorted = Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    patterns.push(`Números em alta: ${sorted.map((e) => e[0]).join(', ')}`);

    // Volatilidade
    const values = Object.values(frequency);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / values.length;
    const volatility = Math.sqrt(variance);

    if (volatility > avg * 0.5) {
      patterns.push('Alta volatilidade detectada');
    }

    return patterns;
  }

  private static detectMediumTermPatterns(
    draws: any[],
    frequency: Record<number, number>
  ): string[] {
    const patterns: string[] = [];

    // Tendência
    const firstHalf = draws.slice(0, Math.floor(draws.length / 2));
    const secondHalf = draws.slice(Math.floor(draws.length / 2));

    const firstHalfAvg = this.calculateAverageFrequency(firstHalf);
    const secondHalfAvg = this.calculateAverageFrequency(secondHalf);

    if (secondHalfAvg > firstHalfAvg * 1.1) {
      patterns.push('Tendência de aumento detectada');
    } else if (secondHalfAvg < firstHalfAvg * 0.9) {
      patterns.push('Tendência de redução detectada');
    }

    // Ciclos
    const cycleLength = this.detectCycleLength(draws);
    if (cycleLength > 0) {
      patterns.push(`Ciclo de ${cycleLength} sorteios detectado`);
    }

    return patterns;
  }

  private static detectLongTermPatterns(
    draws: any[],
    frequency: Record<number, number>
  ): string[] {
    const patterns: string[] = [];

    // Distribuição
    const values = Object.values(frequency);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);

    const distribution = ((max - min) / avg) * 100;
    if (distribution > 50) {
      patterns.push('Distribuição desigual de números');
    } else {
      patterns.push('Distribuição uniforme de números');
    }

    // Números raros
    const rareNumbers = Object.entries(frequency)
      .filter((e) => e[1] < avg * 0.5)
      .map((e) => e[0]);

    if (rareNumbers.length > 0) {
      patterns.push(`${rareNumbers.length} números raros identificados`);
    }

    return patterns;
  }

  private static calculateAverageFrequency(draws: any[]): number {
    const frequency: Record<number, number> = {};

    draws.forEach((draw: any) => {
      (draw.numbers || []).forEach((num: number) => {
        frequency[num] = (frequency[num] || 0) + 1;
      });
    });

    const values = Object.values(frequency);
    return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  }

  private static detectCycleLength(draws: any[]): number {
    // Implementação simplificada
    // Em produção, usar análise de Fourier ou autocorrelação
    if (draws.length < 20) return 0;

    for (let cycle = 5; cycle <= 30; cycle++) {
      let matches = 0;
      for (let i = cycle; i < draws.length; i++) {
        const current = draws[i].numbers || [];
        const previous = draws[i - cycle].numbers || [];
        const overlap = current.filter((n: number) => previous.includes(n)).length;
        if (overlap >= 10) matches++;
      }

      if (matches > draws.length - cycle - 5) {
        return cycle;
      }
    }

    return 0;
  }

  private static combineInsights(
    shortTerm: ContextAnalysis,
    mediumTerm: ContextAnalysis,
    longTerm: ContextAnalysis
  ): string[] {
    const insights: string[] = [];

    // Comparar períodos
    const shortTermNumbers = new Set(shortTerm.numbers);
    const mediumTermNumbers = new Set(mediumTerm.numbers);
    const longTermNumbers = new Set(longTerm.numbers);

    const commonToAll = Array.from(shortTermNumbers).filter(
      (n) => mediumTermNumbers.has(n) && longTermNumbers.has(n)
    );

    if (commonToAll.length > 0) {
      insights.push(
        `Números consistentes em todos os períodos: ${commonToAll.slice(0, 5).join(', ')}`
      );
    }

    // Divergências
    const shortTermOnly = Array.from(shortTermNumbers).filter(
      (n) => !mediumTermNumbers.has(n)
    );

    if (shortTermOnly.length > 0) {
      insights.push(`Números emergentes no curto prazo: ${shortTermOnly.slice(0, 3).join(', ')}`);
    }

    // Recomendação combinada
    insights.push(
      'Recomendação: Combinar números consistentes com emergentes para otimizar estratégia'
    );

    return insights;
  }
}
