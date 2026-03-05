export interface ValidationResult {
  method: string;
  score: number;
  status: 'passed' | 'warning' | 'failed';
  details: string;
}

export interface CrossValidationReport {
  recommendation: number[];
  validationMethods: ValidationResult[];
  overallScore: number;
  isReliable: boolean;
  recommendations: string[];
  timestamp: Date;
}

export class CrossValidationService {
  static async validateRecommendation(
    recommendation: number[],
    analysisData: Record<string, any>
  ): Promise<CrossValidationReport> {
    try {
      // Executar múltiplos métodos de validação em paralelo
      const [
        frequencyValidation,
        patternValidation,
        statisticalValidation,
        historicalValidation,
        consistencyValidation,
      ] = await Promise.all([
        this.validateFrequency(recommendation, analysisData),
        this.validatePatterns(recommendation, analysisData),
        this.validateStatistical(recommendation, analysisData),
        this.validateHistorical(recommendation, analysisData),
        this.validateConsistency(recommendation, analysisData),
      ]);

      const validationMethods = [
        frequencyValidation,
        patternValidation,
        statisticalValidation,
        historicalValidation,
        consistencyValidation,
      ];

      // Calcular score geral
      const overallScore = this.calculateOverallScore(validationMethods);

      // Determinar confiabilidade
      const isReliable = overallScore >= 0.75;

      // Gerar recomendações
      const recommendations = this.generateValidationRecommendations(validationMethods);

      return {
        recommendation,
        validationMethods,
        overallScore,
        isReliable,
        recommendations,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('[CrossValidation] Erro na validação cruzada:', error);
      throw new Error('Falha ao validar recomendação');
    }
  }

  private static async validateFrequency(
    recommendation: number[],
    analysisData: Record<string, any>
  ): Promise<ValidationResult> {
    // Verificar se números recomendados têm alta frequência
    const mostFrequent = analysisData.mostFrequent || [];
    const matchCount = recommendation.filter((n) => mostFrequent.includes(n)).length;
    const score = matchCount / recommendation.length;

    return {
      method: 'Validação de Frequência',
      score,
      status: score >= 0.7 ? 'passed' : score >= 0.5 ? 'warning' : 'failed',
      details: `${matchCount} de ${recommendation.length} números estão entre os mais frequentes`,
    };
  }

  private static async validatePatterns(
    recommendation: number[],
    analysisData: Record<string, any>
  ): Promise<ValidationResult> {
    // Verificar se números seguem padrões detectados
    const patterns = analysisData.patterns || [];
    const matchedPatterns = patterns.filter((p: any) =>
      recommendation.some((n) => p.includes(n))
    ).length;

    const score = patterns.length > 0 ? matchedPatterns / patterns.length : 0.5;

    return {
      method: 'Validação de Padrões',
      score,
      status: score >= 0.7 ? 'passed' : score >= 0.5 ? 'warning' : 'failed',
      details: `${matchedPatterns} de ${patterns.length} padrões detectados`,
    };
  }

  private static async validateStatistical(
    recommendation: number[],
    analysisData: Record<string, any>
  ): Promise<ValidationResult> {
    // Validação estatística
    const avgFrequency = analysisData.averageFrequency || 0;
    const recommendedFrequencies = recommendation.map(
      (n) => analysisData.frequency?.[n] || 0
    );

    const avgRecommendedFrequency =
      recommendedFrequencies.reduce((a, b) => a + b, 0) / recommendedFrequencies.length;

    const score = Math.min(1, avgRecommendedFrequency / (avgFrequency * 1.5));

    return {
      method: 'Validação Estatística',
      score,
      status: score >= 0.7 ? 'passed' : score >= 0.5 ? 'warning' : 'failed',
      details: `Frequência média recomendada: ${avgRecommendedFrequency.toFixed(2)}`,
    };
  }

  private static async validateHistorical(
    recommendation: number[],
    analysisData: Record<string, any>
  ): Promise<ValidationResult> {
    // Validação histórica - números nunca saíram?
    const neverDrawn = recommendation.filter((n) => !analysisData.allNumbers?.includes(n))
      .length;

    const score = 1 - neverDrawn / recommendation.length;

    return {
      method: 'Validação Histórica',
      score,
      status: score >= 0.9 ? 'passed' : score >= 0.7 ? 'warning' : 'failed',
      details: `${neverDrawn} números nunca foram sorteados`,
    };
  }

  private static async validateConsistency(
    recommendation: number[],
    analysisData: Record<string, any>
  ): Promise<ValidationResult> {
    // Validação de consistência entre métodos
    const shortTermNumbers = new Set(analysisData.shortTermNumbers || []);
    const mediumTermNumbers = new Set(analysisData.mediumTermNumbers || []);
    const longTermNumbers = new Set(analysisData.longTermNumbers || []);

    const consistentCount = recommendation.filter(
      (n) =>
        (shortTermNumbers.has(n) ? 1 : 0) +
          (mediumTermNumbers.has(n) ? 1 : 0) +
          (longTermNumbers.has(n) ? 1 : 0) >=
        2
    ).length;

    const score = consistentCount / recommendation.length;

    return {
      method: 'Validação de Consistência',
      score,
      status: score >= 0.7 ? 'passed' : score >= 0.5 ? 'warning' : 'failed',
      details: `${consistentCount} de ${recommendation.length} números consistentes entre períodos`,
    };
  }

  private static calculateOverallScore(validationMethods: ValidationResult[]): number {
    if (validationMethods.length === 0) return 0;

    const sum = validationMethods.reduce((acc, method) => acc + method.score, 0);
    return Math.round((sum / validationMethods.length) * 10000) / 100;
  }

  private static generateValidationRecommendations(
    validationMethods: ValidationResult[]
  ): string[] {
    const recommendations: string[] = [];

    validationMethods.forEach((method) => {
      if (method.status === 'failed') {
        recommendations.push(
          `Aviso: ${method.method} falhou. ${method.details}`
        );
      } else if (method.status === 'warning') {
        recommendations.push(
          `Atenção: ${method.method} apresentou resultado intermediário. ${method.details}`
        );
      }
    });

    if (recommendations.length === 0) {
      recommendations.push('Todas as validações passaram com sucesso');
    }

    return recommendations;
  }

  static async validateMultipleRecommendations(
    recommendations: number[][],
    analysisData: Record<string, any>
  ): Promise<CrossValidationReport[]> {
    return Promise.all(
      recommendations.map((rec) => this.validateRecommendation(rec, analysisData))
    );
  }

  static compareValidationResults(
    results: CrossValidationReport[]
  ): {
    bestRecommendation: number[];
    bestScore: number;
    comparison: string;
  } {
    if (results.length === 0) {
      return {
        bestRecommendation: [],
        bestScore: 0,
        comparison: 'Nenhuma recomendação disponível',
      };
    }

    const best = results.reduce((prev, current) =>
      current.overallScore > prev.overallScore ? current : prev
    );

    const comparison = results
      .map(
        (r, idx) =>
          `Recomendação ${idx + 1}: Score ${r.overallScore.toFixed(2)} - ${r.isReliable ? 'Confiável' : 'Não confiável'}`
      )
      .join('\n');

    return {
      bestRecommendation: best.recommendation,
      bestScore: best.overallScore,
      comparison,
    };
  }
}
