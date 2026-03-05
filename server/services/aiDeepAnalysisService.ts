import { AISearchService } from './aiSearchService';
import { AdvancedFrequencyService } from './advancedFrequencyService';
import { PatternDetectionService } from './patternDetectionService';

/**
 * Serviço de análise profunda para o Cérebro IA
 * Realiza análises estruturadas e gera insights detalhados
 */
export class AIDeepAnalysisService {
  /**
   * Análise completa de números
   */
  static async analyzeNumbers(numbers: number[]) {
    const analysis = {
      numbers,
      count: numbers.length,
      sum: numbers.reduce((a, b) => a + b, 0),
      average: (numbers.reduce((a, b) => a + b, 0) / numbers.length).toFixed(2),
      min: Math.min(...numbers),
      max: Math.max(...numbers),
      range: Math.max(...numbers) - Math.min(...numbers),
      evenCount: numbers.filter((n) => n % 2 === 0).length,
      oddCount: numbers.filter((n) => n % 2 !== 0).length,
      primes: numbers.filter((n) => this.isPrime(n)),
      duplicates: this.findDuplicates(numbers),
    };

    return analysis;
  }

  /**
   * Análise de tendências
   */
  static async analyzeTrends() {
    const recentDraws = await AISearchService.searchRecentDraws(50);
    const frequentNumbers = await AISearchService.searchMostFrequentNumbers(15);
    const patterns = await AISearchService.searchNumberPatterns();

    const trends = {
      hotNumbers: frequentNumbers.mostFrequent.slice(0, 5),
      coldNumbers: await AISearchService.searchLeastFrequentNumbers(5),
      patterns,
      recommendation: this.generateTrendRecommendation(frequentNumbers, patterns),
    };

    return trends;
  }

  /**
   * Análise de probabilidade
   */
  static async analyzeProbability(numbers: number[]) {
    const recentDraws = await AISearchService.searchRecentDraws(100);
    const analysis = await this.analyzeNumbers(numbers);

    // Calcular probabilidade baseado em frequência histórica
    let probabilityScore = 0;
    let reasoning: string[] = [];

    // Números frequentes têm maior probabilidade
    const frequentNumbers = await AISearchService.searchMostFrequentNumbers(10);
    const frequentSet = new Set(frequentNumbers.mostFrequent.map((f: any) => f.number));

    numbers.forEach((num) => {
      if (frequentSet.has(num)) {
        probabilityScore += 0.15;
        reasoning.push(`Número ${num} é frequente (probabilidade +15%)`);
      }
    });

    // Razão par/ímpar
    if (analysis.evenCount >= 7 && analysis.evenCount <= 9) {
      probabilityScore += 0.1;
      reasoning.push(`Razão par/ímpar balanceada (probabilidade +10%)`);
    }

    // Soma na faixa esperada (180-220)
    if (analysis.sum >= 180 && analysis.sum <= 220) {
      probabilityScore += 0.1;
      reasoning.push(`Soma dentro da faixa esperada (probabilidade +10%)`);
    }

    // Sem números consecutivos demais
    const consecutiveCount = this.countConsecutivePairs(numbers);
    if (consecutiveCount <= 2) {
      probabilityScore += 0.05;
      reasoning.push(`Distribuição de números consecutivos adequada (probabilidade +5%)`);
    }

    return {
      numbers,
      probabilityScore: Math.min(probabilityScore + 0.2, 0.95).toFixed(3),
      reasoning,
      confidence: 'medium',
    };
  }

  /**
   * Análise comparativa
   */
  static async compareStrategies(strategies: any[]) {
    const comparisons = await Promise.all(
      strategies.map(async (strategy) => ({
        name: strategy.name,
        numbers: strategy.numbers,
        probability: await this.analyzeProbability(strategy.numbers),
        analysis: await this.analyzeNumbers(strategy.numbers),
      }))
    );

    // Ordenar por probabilidade
    const ranked = comparisons.sort(
      (a, b) => parseFloat(b.probability.probabilityScore) - parseFloat(a.probability.probabilityScore)
    );

    return {
      total: comparisons.length,
      ranked,
      recommendation: ranked[0],
    };
  }

  /**
   * Análise de risco
   */
  static async analyzeRisk(numbers: number[]) {
    const analysis = await this.analyzeNumbers(numbers);

    let riskScore = 0;
    let riskFactors: string[] = [];

    // Números muito frequentes = risco de muita concorrência
    const frequentNumbers = await AISearchService.searchMostFrequentNumbers(5);
    const topFrequent = frequentNumbers.mostFrequent.map((f: any) => f.number);
    const frequentInSelection = numbers.filter((n) => topFrequent.includes(n)).length;

    if (frequentInSelection >= 3) {
      riskScore += 0.3;
      riskFactors.push('Muitos números muito frequentes (maior concorrência)');
    }

    // Soma muito alta ou muito baixa
    if (analysis.sum < 150 || analysis.sum > 230) {
      riskScore += 0.2;
      riskFactors.push('Soma fora da faixa esperada');
    }

    // Muitos números consecutivos
    const consecutiveCount = this.countConsecutivePairs(numbers);
    if (consecutiveCount > 3) {
      riskScore += 0.15;
      riskFactors.push('Muitos números consecutivos');
    }

    return {
      numbers,
      riskScore: Math.min(riskScore, 1).toFixed(2),
      riskLevel: riskScore < 0.3 ? 'low' : riskScore < 0.6 ? 'medium' : 'high',
      riskFactors,
    };
  }

  /**
   * Gerar insight personalizado
   */
  static async generatePersonalizedInsight(userPreferences: any) {
    const trends = await this.analyzeTrends();
    const stats = await AISearchService.searchGeneralStatistics();

    const totalDraws = 'totalDraws' in stats ? stats.totalDraws : 0;

    const insight = {
      timestamp: new Date(),
      userPreferences,
      currentTrends: trends.hotNumbers,
      recommendation: `Baseado em análise de ${totalDraws} sorteios, recomenda-se focar em números frequentes com distribuição equilibrada de pares/ímpares.`,
      confidence: 0.78,
    };

    return insight;
  }

  /**
   * Verificar se número é primo
   */
  private static isPrime(num: number): boolean {
    if (num <= 1) return false;
    if (num <= 3) return true;
    if (num % 2 === 0 || num % 3 === 0) return false;
    for (let i = 5; i * i <= num; i += 6) {
      if (num % i === 0 || num % (i + 2) === 0) return false;
    }
    return true;
  }

  /**
   * Encontrar duplicatas
   */
  private static findDuplicates(numbers: number[]): number[] {
    return numbers.filter((num, index) => numbers.indexOf(num) !== index);
  }

  /**
   * Contar pares consecutivos
   */
  private static countConsecutivePairs(numbers: number[]): number {
    const sorted = [...numbers].sort((a, b) => a - b);
    let count = 0;
    for (let i = 0; i < sorted.length - 1; i++) {
      if (sorted[i + 1] - sorted[i] === 1) count++;
    }
    return count;
  }

  /**
   * Gerar recomendação baseado em tendências
   */
  private static generateTrendRecommendation(frequentNumbers: any, patterns: any): string {
    const topNumbers = frequentNumbers.mostFrequent.slice(0, 5).map((f: any) => f.number);
    return `Considere incluir números frequentes: ${topNumbers.join(', ')}. Mantenha razão par/ímpar balanceada.`;
  }
}
