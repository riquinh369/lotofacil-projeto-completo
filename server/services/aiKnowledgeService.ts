import { getDb } from '../db';
import {
  draws,
  numberFrequency,
  strategies,
  generatedGames,
  performanceMetrics,
  discoveredPatterns,
  cycleAnalysis,
} from '../../drizzle/schema';
import { desc, and, gte, lte } from 'drizzle-orm';
import { AdvancedFrequencyService } from './advancedFrequencyService';
import { PatternDetectionService } from './patternDetectionService';
import { StrategyMetadataService } from './strategyMetadataService';

/**
 * Serviço de conhecimento para IA acessar dados do aplicativo
 * Fornece acesso completo e autônomo a todas as informações
 */
export class AIKnowledgeService {
  /**
   * Obter todas as estratégias com metadados completos
   */
  static async getStrategiesKnowledge() {
    try {
      return await StrategyMetadataService.getAllStrategiesWithMetadata();
    } catch (error) {
      console.error('Erro ao obter conhecimento de estratégias:', error);
      throw error;
    }
  }

  /**
   * Obter histórico de sorteios recentes
   */
  static async getRecentDraws(limit: number = 50) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    try {
      const recentDraws = await db
        .select()
        .from(draws)
        .orderBy(desc(draws.drawDate))
        .limit(limit as any);

      return recentDraws;
    } catch (error) {
      console.error('Erro ao obter sorteios recentes:', error);
      throw error;
    }
  }

  /**
   * Obter análise de frequência completa
   */
  static async getFrequencyAnalysis() {
    try {
      const frequency30 = await AdvancedFrequencyService.getDetailedFrequency([30]);
      const frequency100 = await AdvancedFrequencyService.getDetailedFrequency([100]);
      const hotAndCold = await AdvancedFrequencyService.getHotAndColdNumbers(30);

      return {
        last30Draws: frequency30,
        last100Draws: frequency100,
        hotAndColdNumbers: hotAndCold,
      };
    } catch (error) {
      console.error('Erro ao obter análise de frequência:', error);
      throw error;
    }
  }

  /**
   * Obter todos os padrões detectados
   */
  static async getPatternsAnalysis() {
    try {
      const repetition = await PatternDetectionService.getRepetitionPatterns();
      const evenOdd = await PatternDetectionService.getEvenOddPatterns();
      const sum = await PatternDetectionService.getSumPatterns();
      const lineColumn = await PatternDetectionService.getLineColumnPatterns();
      const cycles = await PatternDetectionService.getCyclePatterns();

      return {
        repetitionPatterns: repetition,
        evenOddPatterns: evenOdd,
        sumPatterns: sum,
        lineColumnPatterns: lineColumn,
        cyclePatterns: cycles,
      };
    } catch (error) {
      console.error('Erro ao obter análise de padrões:', error);
      throw error;
    }
  }

  /**
   * Obter métricas de desempenho do aplicativo
   */
  static async getApplicationMetrics() {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    try {
      // Contar jogos gerados
      const totalGames = await db.select().from(generatedGames);

      // Obter últimas métricas de desempenho
      const metrics = await db
        .select()
        .from(performanceMetrics)
        .orderBy(desc(performanceMetrics.createdAt))
        .limit(10 as any);

      // Contar padrões descobertos
      const patterns = await db.select().from(discoveredPatterns);

      // Contar ciclos analisados
      const cycles = await db.select().from(cycleAnalysis);

      return {
        totalGamesGenerated: totalGames.length,
        recentMetrics: metrics,
        totalPatternsDiscovered: patterns.length,
        totalCyclesAnalyzed: cycles.length,
        applicationHealth: {
          status: 'healthy',
          lastUpdate: new Date().toISOString(),
          dataPoints: totalGames.length + patterns.length + cycles.length,
        },
      };
    } catch (error) {
      console.error('Erro ao obter métricas do aplicativo:', error);
      throw error;
    }
  }

  /**
   * Obter status completo do aplicativo para IA
   */
  static async getApplicationStatus() {
    try {
      const strategies = await this.getStrategiesKnowledge();
      const recentDraws = await this.getRecentDraws(20);
      const frequency = await this.getFrequencyAnalysis();
      const patterns = await this.getPatternsAnalysis();
      const metrics = await this.getApplicationMetrics();

      return {
        timestamp: new Date().toISOString(),
        strategies: {
          total: strategies.length,
          list: strategies,
        },
        recentActivity: {
          lastDraws: recentDraws.slice(0, 5),
          totalDrawsAnalyzed: recentDraws.length,
        },
        analysis: {
          frequency,
          patterns,
        },
        metrics,
        summary: {
          description: `Aplicativo Lotofácil IA com ${strategies.length} estratégias, ${recentDraws.length} sorteios analisados, ${patterns.cyclePatterns?.completedCycles?.length || 0} ciclos detectados`,
          aiCapabilities: [
            'Análise de frequência em tempo real',
            'Detecção de padrões avançada',
            'Otimização de estratégias',
            'Recomendações personalizadas',
            'Aprendizado contínuo',
          ],
        },
      };
    } catch (error) {
      console.error('Erro ao obter status do aplicativo:', error);
      throw error;
    }
  }

  /**
   * Gerar recomendações baseado em análise completa
   */
  static async generateRecommendations() {
    try {
      const status = await this.getApplicationStatus();
      const strategies = status.strategies.list;
      const frequency = status.analysis.frequency;
      const patterns = status.analysis.patterns;

      const recommendations: any[] = [];

      // Recomendação 1: Estratégia baseada em frequência
      const hotNumbers = Object.values(frequency.hotAndColdNumbers).filter(
        (n: any) => n.frequency === 'hot'
      );
      if (hotNumbers.length > 12) {
        recommendations.push({
          type: 'strategy',
          priority: 'high',
          title: 'Usar Estratégia Híbrida',
          reason: `Detectados ${hotNumbers.length} números quentes. Estratégia Híbrida é ideal para aproveitar essa tendência.`,
          confidence: 85,
        });
      }

      // Recomendação 2: Padrão de ciclos
      if (patterns.cyclePatterns?.completedCycles?.length > 0) {
        recommendations.push({
          type: 'pattern',
          priority: 'high',
          title: 'Ciclos Detectados',
          reason: `${patterns.cyclePatterns.completedCycles.length} ciclos completos foram detectados. Considere números em transição.`,
          confidence: 78,
        });
      }

      // Recomendação 3: Números primos
      const primeNumbers = [2, 3, 5, 7, 11, 13, 17, 19, 23];
      const primeFrequency = primeNumbers.map(
        (n) => frequency.last30Draws[n]?.totalPercentage || 0
      );
      const avgPrimeFreq = primeFrequency.reduce((a, b) => a + b, 0) / primeFrequency.length;
      if (avgPrimeFreq > 5) {
        recommendations.push({
          type: 'pattern',
          priority: 'medium',
          title: 'Números Primos em Alta',
          reason: `Números primos têm frequência média de ${avgPrimeFreq.toFixed(1)}%. Recomenda-se incluir 5-6 primos.`,
          confidence: 72,
        });
      }

      // Recomendação 4: Soma alvo
      const recentSums = (await this.getRecentDraws(10)).map((d: any) =>
        d.numbers.reduce((a: number, b: number) => a + b, 0)
      );
      const avgSum = recentSums.reduce((a, b) => a + b, 0) / recentSums.length;
      recommendations.push({
        type: 'parameter',
        priority: 'medium',
        title: 'Soma Alvo Recomendada',
        reason: `Soma média dos últimos 10 sorteios: ${avgSum.toFixed(0)}. Recomenda-se alvo entre 180-220.`,
        confidence: 88,
      });

      return {
        timestamp: new Date().toISOString(),
        totalRecommendations: recommendations.length,
        recommendations: recommendations.sort((a, b) => b.priority === 'high' ? -1 : 1),
      };
    } catch (error) {
      console.error('Erro ao gerar recomendações:', error);
      throw error;
    }
  }

  /**
   * Obter contexto completo para chat da IA
   */
  static async getChatContext() {
    try {
      const status = await this.getApplicationStatus();
      const recommendations = await this.generateRecommendations();

      return {
        context: {
          applicationName: 'Lotofácil: Guia Estratégico Otimizado',
          purpose: 'Análise inteligente e otimização de estratégias para Lotofácil',
          timestamp: new Date().toISOString(),
        },
        knowledge: {
          strategies: status.strategies.list,
          recentDraws: status.recentActivity.lastDraws,
          frequencyAnalysis: status.analysis.frequency,
          patternAnalysis: status.analysis.patterns,
          metrics: status.metrics,
        },
        recommendations,
        instructions: `Você é o Cérebro IA do aplicativo Lotofácil. Você tem acesso completo a todos os dados, análises e estratégias. 
        
Seu papel é:
1. Analisar dados em tempo real
2. Fornecer recomendações inteligentes
3. Explicar padrões e tendências
4. Sugerir melhorias de estratégias
5. Aprender com feedback dos usuários

Sempre cite dados e confiança nas suas recomendações. Use o contexto fornecido para fazer análises precisas.`,
      };
    } catch (error) {
      console.error('Erro ao obter contexto do chat:', error);
      throw error;
    }
  }
}
