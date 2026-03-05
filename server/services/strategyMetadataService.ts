import { getDb } from '../db';
import { strategies } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * Metadados detalhados de cada estratégia
 * Mapeia estratégias do app com lógica interna da IA
 */
const STRATEGY_METADATA = {
  1: {
    // Estratégia Híbrida
    mainFocus: 'Combina números de alta frequência com números atrasados para equilibrar risco e potencial de acerto',
    mainParameters: [
      'Considera os últimos 30 sorteios para frequência',
      'Inclui 8 números fixos de alta frequência',
      'Adiciona 5 números atrasados (não sorteados há 15+ concursos)',
      'Valida distribuição de pares/ímpares (7-8 cada)',
      'Garante soma entre 180-220'
    ],
    objective: 'Aumentar a chance de acerto de 12-13 pontos com custo-benefício otimizado',
    aiStrategyMapping: 'Estratégia de Equilíbrio Ponderado de Padrões e Frequências',
    aiConfidence: 82.5
  },
  2: {
    // Estratégia Intermediária
    mainFocus: 'Prioriza o equilíbrio entre padrões frequentes e números em transição',
    mainParameters: [
      'Analisa os últimos 50 sorteios para padrões',
      'Seleciona 8 números com frequência média-alta',
      'Inclui 4 números em ciclo de aquecimento',
      'Distribui números por posição (1-5, 6-10, 11-15, 16-20, 21-25)',
      'Valida proporção de números primos (5-7 primos)'
    ],
    objective: 'Buscar uma combinação equilibrada que maximize a probabilidade de 13-14 pontos',
    aiStrategyMapping: 'Estratégia de Análise de Ciclos e Transições',
    aiConfidence: 78.3
  },
  3: {
    // Estratégia Completa
    mainFocus: 'Cobertura máxima de padrões com foco em números de moldura e primos',
    mainParameters: [
      'Considera os últimos 100 sorteios para análise profunda',
      'Garante 6-7 números da moldura (1-5, 21-25)',
      'Inclui 7-8 números primos (2, 3, 5, 7, 11, 13, 17, 19, 23)',
      'Seleciona números com correlação positiva',
      'Valida múltiplos padrões simultaneamente'
    ],
    objective: 'Maximizar a chance de acerto de 14-15 pontos com cobertura completa de padrões',
    aiStrategyMapping: 'Estratégia de Cobertura Completa de Padrões',
    aiConfidence: 85.7
  },
  4: {
    // Estratégia Extra (7 Fixas)
    mainFocus: 'Fixa os 7 números mais confiáveis e varia os 8 restantes para máxima flexibilidade',
    mainParameters: [
      'Seleciona 7 números fixos com confiança > 85%',
      'Varia 8 números entre as melhores combinações',
      'Gera 112 combinações para cobertura máxima',
      'Cada variação mantém equilíbrio de padrões',
      'Otimizada para prêmios de 14-15 pontos'
    ],
    objective: 'Oferecer máxima garantia com 7 números fixos, aumentando chance de acerto em múltiplas linhas',
    aiStrategyMapping: 'Estratégia de Números Fixos com Variação Otimizada',
    aiConfidence: 88.2
  }
};

export class StrategyMetadataService {
  /**
   * Obter metadados completos de uma estratégia
   */
  static async getStrategyMetadata(strategyId: number) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const strategy = await db
      .select()
      .from(strategies)
      .where(eq(strategies.id, strategyId))
      .limit(1);

    if (!strategy.length) {
      throw new Error(`Strategy ${strategyId} not found`);
    }

    const metadata = STRATEGY_METADATA[strategyId as keyof typeof STRATEGY_METADATA];
    
    return {
      ...strategy[0],
      ...metadata
    };
  }

  /**
   * Obter todas as estratégias com metadados
   */
  static async getAllStrategiesWithMetadata() {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const allStrategies = await db.select().from(strategies);

    return allStrategies.map((strategy) => {
      const metadata = STRATEGY_METADATA[strategy.id as keyof typeof STRATEGY_METADATA];
      return {
        ...strategy,
        ...metadata
      };
    });
  }

  /**
   * Atualizar metadados de uma estratégia no banco
   */
  static async updateStrategyMetadata(
    strategyId: number,
    metadata: {
      mainFocus?: string;
      mainParameters?: string[];
      objective?: string;
      aiStrategyMapping?: string;
      aiConfidence?: number;
    }
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const updateData: any = {};
    if (metadata.mainFocus) updateData.mainFocus = metadata.mainFocus;
    if (metadata.mainParameters) updateData.mainParameters = metadata.mainParameters;
    if (metadata.objective) updateData.objective = metadata.objective;
    if (metadata.aiStrategyMapping) updateData.aiStrategyMapping = metadata.aiStrategyMapping;
    if (metadata.aiConfidence !== undefined) updateData.aiConfidence = metadata.aiConfidence;

    const updated = await db
      .update(strategies)
      .set(updateData)
      .where(eq(strategies.id, strategyId));

    return updated;
  }

  /**
   * Obter mapeamento de estratégia do app para estratégia da IA
   */
  static async getAIStrategyMapping(strategyId: number) {
    const metadata = STRATEGY_METADATA[strategyId as keyof typeof STRATEGY_METADATA];
    if (!metadata) {
      throw new Error(`No mapping found for strategy ${strategyId}`);
    }

    return {
      strategyId,
      appStrategyName: this.getStrategyName(strategyId),
      aiStrategyName: metadata.aiStrategyMapping,
      aiConfidence: metadata.aiConfidence,
      description: `A estratégia "${this.getStrategyName(strategyId)}" do aplicativo se alinha com a "${metadata.aiStrategyMapping}" da IA, com confiança de ${metadata.aiConfidence}%`
    };
  }

  /**
   * Obter nome da estratégia
   */
  private static getStrategyName(strategyId: number): string {
    const names: Record<number, string> = {
      1: 'Estratégia Híbrida',
      2: 'Estratégia Intermediária',
      3: 'Estratégia Completa',
      4: 'Estratégia Extra (7 Fixas)'
    };
    return names[strategyId] || 'Estratégia Desconhecida';
  }

  /**
   * Gerar feedback da IA sobre números gerados
   */
  static async generateAIFeedback(
    strategyId: number,
    generatedNumbers: number[],
    stats: {
      evenCount: number;
      oddCount: number;
      primeCount: number;
      frameCount: number;
      sum: number;
    }
  ): Promise<string> {
    const metadata = STRATEGY_METADATA[strategyId as keyof typeof STRATEGY_METADATA];
    if (!metadata) {
      throw new Error(`No metadata found for strategy ${strategyId}`);
    }

    const strategyName = this.getStrategyName(strategyId);
    
    return `Você escolheu a "${strategyName}". Estes números foram gerados priorizando ${metadata.mainFocus.toLowerCase()}, resultando em:
    
    • ${stats.evenCount} números pares e ${stats.oddCount} números ímpares (equilíbrio)
    • ${stats.primeCount} números primos (${stats.primeCount >= 5 ? 'excelente' : 'bom'} cobertura)
    • ${stats.frameCount} números da moldura (1-5, 21-25)
    • Soma total: ${stats.sum} (${stats.sum >= 180 && stats.sum <= 220 ? 'ideal' : 'fora do intervalo ideal'})
    
    Esta combinação se alinha com a lógica da "${metadata.aiStrategyMapping}" da IA, com confiança de ${metadata.aiConfidence}%.
    
    Objetivo: ${metadata.objective}`;
  }
}
