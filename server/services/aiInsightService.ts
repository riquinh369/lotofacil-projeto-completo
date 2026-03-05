import { invokeLLM } from '../_core/llm';

interface PatternDiscovery {
  pattern: string;
  frequency: number;
}

interface NumberCorrelation {
  number1: number;
  number2: number;
  strength: number;
}

interface InsightRequest {
  patterns: PatternDiscovery[];
  correlations: NumberCorrelation[];
  recentDraws: number[][];
  confidence: number;
}

interface AIInsight {
  summary: string;
  analysis: string;
  recommendations: string[];
  confidence: number;
  generatedAt: Date;
}

/**
 * Serviço de insights com IA usando LLM do Manus
 * Gera análises em linguagem natural sobre padrões descobertos
 */
export class AIInsightService {
  /**
   * Gerar insights sobre padrões descobertos
   */
  async generatePatternInsights(request: InsightRequest): Promise<AIInsight> {
    try {
      const prompt = this.buildPatternPrompt(request);

      console.log('[LLM] Gerando insights sobre padrões...');

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em análise de padrões de Lotofácil. 
Analise os dados fornecidos e gere insights detalhados em português-br.
Seja conciso mas informativo. Foque em padrões práticos e acionáveis.`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : 'Sem análise disponível';

      return {
        summary: this.extractSummary(content),
        analysis: content,
        recommendations: this.extractRecommendations(content),
        confidence: request.confidence,
        generatedAt: new Date(),
      };
    } catch (error) {
      console.error('[LLM Error] Erro ao gerar insights:', error);
      throw error;
    }
  }

  /**
   * Gerar explicação de recomendação
   */
  async explainRecommendation(
    strategy: string,
    confidence: number,
    reasoning: string
  ): Promise<string> {
    try {
      const prompt = `
Explique por que a estratégia "${strategy}" é recomendada com ${(confidence * 100).toFixed(1)}% de confiança.

Raciocínio técnico: ${reasoning}

Forneça uma explicação clara e concisa em português-br que um usuário possa entender.
`;

      console.log('[LLM] Gerando explicação de recomendação...');

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content:
              'Você é um especialista em Lotofácil que explica recomendações de forma clara e acessível.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      return typeof response.choices[0].message.content === 'string'
        ? response.choices[0].message.content
        : 'Sem explicação disponível';
    } catch (error) {
      console.error('[LLM Error] Erro ao explicar recomendação:', error);
      throw error;
    }
  }

  /**
   * Gerar relatório personalizado
   */
  async generatePersonalizedReport(
    userName: string,
    stats: any,
    patterns: PatternDiscovery[]
  ): Promise<string> {
    try {
      const prompt = `
Gere um relatório personalizado para ${userName} sobre sua performance em Lotofácil.

Estatísticas:
- Jogos gerados: ${stats.gamesGenerated}
- Taxa de acerto: ${(stats.winRate * 100).toFixed(1)}%
- ROI: ${(stats.roi * 100).toFixed(1)}%
- Estratégia favorita: ${stats.favoriteStrategy}

Padrões descobertos:
${patterns.map((p) => `- ${p.pattern}: ${p.frequency}% de frequência`).join('\n')}

Crie um relatório motivador e informativo em português-br.
`;

      console.log('[LLM] Gerando relatório personalizado...');

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content:
              'Você é um analista de Lotofácil que cria relatórios personalizados e motivadores.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      return typeof response.choices[0].message.content === 'string'
        ? response.choices[0].message.content
        : 'Sem relatório disponível';
    } catch (error) {
      console.error('[LLM Error] Erro ao gerar relatório:', error);
      throw error;
    }
  }

  /**
   * Analisar tendências e fazer previsões
   */
  async analyzeTrends(
    recentDraws: number[][],
    historicalData: any
  ): Promise<{
    trend: string;
    forecast: string;
    confidence: number;
  }> {
    try {
      const prompt = `
Analise as seguintes tendências de Lotofácil:

Últimos sorteios: ${recentDraws.map((d) => d.join(', ')).join(' | ')}

Dados históricos:
- Números mais frequentes: ${historicalData.topNumbers.join(', ')}
- Números menos frequentes: ${historicalData.bottomNumbers.join(', ')}
- Média de soma: ${historicalData.averageSum}
- Distribuição pares/ímpares: ${historicalData.evenOddRatio}

Forneça:
1. Análise da tendência atual
2. Previsão para próximos sorteios
3. Nível de confiança (0-100%)

Responda em português-br de forma estruturada.
`;

      console.log('[LLM] Analisando tendências...');

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content:
              'Você é um especialista em análise de tendências de Lotofácil.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      return {
        trend: this.extractTrend(content),
        forecast: content,
        confidence: this.extractConfidence(content),
      };
    } catch (error) {
      console.error('[LLM Error] Erro ao analisar tendências:', error);
      throw error;
    }
  }

  /**
   * Construir prompt para análise de padrões
   */
  private buildPatternPrompt(request: InsightRequest): string {
    const patternText = request.patterns
      .map((p) => `- ${p.pattern}: ${(p.frequency * 100).toFixed(1)}% frequência`)
      .join('\n');

    const correlationText = request.correlations
      .slice(0, 5)
      .map((c) => `- Números ${c.number1} e ${c.number2}: ${(c.strength * 100).toFixed(1)}% correlação`)
      .join('\n');

    return `
Analise os seguintes padrões descobertos em Lotofácil:

PADRÕES DETECTADOS:
${patternText}

CORRELAÇÕES ENTRE NÚMEROS:
${correlationText}

ÚLTIMOS SORTEIOS:
${request.recentDraws.slice(0, 3).map((d) => d.join(', ')).join('\n')}

CONFIANÇA GERAL: ${(request.confidence * 100).toFixed(1)}%

Forneça:
1. Resumo dos padrões principais
2. Análise detalhada dos padrões
3. Recomendações de estratégia
4. Nível de risco/oportunidade

Responda em português-br de forma clara e prática.
`;
  }

  /**
   * Extrair resumo do conteúdo
   */
  private extractSummary(content: string): string {
    const lines = content.split('\n');
    return lines.slice(0, 3).join(' ').substring(0, 200);
  }

  /**
   * Extrair recomendações do conteúdo
   */
  private extractRecommendations(content: string): string[] {
    const recommendations: string[] = [];
    const lines = content.split('\n');

    lines.forEach((line) => {
      if (
        line.includes('recomend') ||
        line.includes('suger') ||
        line.includes('deve')
      ) {
        const cleaned = line.replace(/^[-•*]\s*/, '').trim();
        if (cleaned.length > 10) {
          recommendations.push(cleaned);
        }
      }
    });

    return recommendations.slice(0, 3);
  }

  /**
   * Extrair tendência do conteúdo
   */
  private extractTrend(content: string): string {
    if (content.toLowerCase().includes('alta')) return 'ALTA';
    if (content.toLowerCase().includes('baixa')) return 'BAIXA';
    if (content.toLowerCase().includes('estável')) return 'ESTÁVEL';
    return 'NEUTRA';
  }

  /**
   * Extrair confiança do conteúdo
   */
  private extractConfidence(content: string): number {
    const match = content.match(/(\d+)%/);
    if (match) {
      const confidence = parseInt(match[1]) / 100;
      return Math.min(Math.max(confidence, 0), 1);
    }
    return 0.5;
  }
}

// Instância singleton
export const aiInsightService = new AIInsightService();
