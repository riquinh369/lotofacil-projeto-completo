import { invokeLLM } from '../_core/llm';

export interface PromptOptimization {
  technique: string;
  description: string;
  effectiveness: number;
}

export interface OptimizedPromptResult {
  originalPrompt: string;
  optimizedPrompts: string[];
  selectedPrompt: string;
  techniques: PromptOptimization[];
  expectedImprovement: number;
}

export class AdvancedPromptService {
  private static readonly TECHNIQUES = {
    chainOfThought: 'Pense passo a passo',
    rolePlay: 'Assuma o papel de especialista',
    fewShot: 'Forneça exemplos de entrada e saída',
    structured: 'Estruture a resposta em seções',
    reasoning: 'Explique seu raciocínio',
  };

  static async optimizePrompt(
    originalPrompt: string,
    context: Record<string, any>
  ): Promise<OptimizedPromptResult> {
    try {
      // Gerar múltiplas variações do prompt
      const variations = await this.generatePromptVariations(originalPrompt, context);

      // Selecionar melhor variação
      const selectedPrompt = variations[0]; // Em produção, avaliar cada uma

      // Calcular técnicas aplicadas
      const techniques = this.identifyTechniques(selectedPrompt);

      // Estimar melhoria
      const expectedImprovement = this.calculateExpectedImprovement(techniques);

      return {
        originalPrompt,
        optimizedPrompts: variations,
        selectedPrompt,
        techniques,
        expectedImprovement,
      };
    } catch (error) {
      console.error('[AdvancedPrompt] Erro ao otimizar prompt:', error);
      throw new Error('Falha ao otimizar prompt');
    }
  }

  private static async generatePromptVariations(
    originalPrompt: string,
    context: Record<string, any>
  ): Promise<string[]> {
    const variations: string[] = [];

    // Variação 1: Chain of Thought
    variations.push(
      `${originalPrompt}

Por favor, pense passo a passo e explique seu raciocínio para cada decisão.`
    );

    // Variação 2: Role Play
    variations.push(
      `Você é um especialista em análise de Lotofácil com 20 anos de experiência.

${originalPrompt}

Forneça sua análise profissional.`
    );

    // Variação 3: Structured Output
    variations.push(
      `${originalPrompt}

Por favor, estruture sua resposta da seguinte forma:
1. Análise Inicial
2. Padrões Identificados
3. Recomendações
4. Confiança e Justificativa`
    );

    // Variação 4: Few-Shot
    variations.push(
      `${originalPrompt}

Exemplos de análise bem-sucedida:
- Entrada: Números frequentes [1,2,3,4,5,6]
- Saída: Recomendação com confiança 85%

Agora analise o contexto fornecido.`
    );

    // Variação 5: Reasoning Emphasis
    variations.push(
      `${originalPrompt}

Antes de fornecer a recomendação final, liste todas as evidências que suportam sua análise.`
    );

    return variations;
  }

  private static identifyTechniques(prompt: string): PromptOptimization[] {
    const techniques: PromptOptimization[] = [];

    if (prompt.includes('passo a passo') || prompt.includes('raciocínio')) {
      techniques.push({
        technique: 'Chain of Thought',
        description: 'Decompõe o problema em etapas lógicas',
        effectiveness: 0.92,
      });
    }

    if (prompt.includes('especialista') || prompt.includes('experiência')) {
      techniques.push({
        technique: 'Role Play',
        description: 'Atribui um papel de especialista ao modelo',
        effectiveness: 0.88,
      });
    }

    if (prompt.includes('estruture') || prompt.includes('seções')) {
      techniques.push({
        technique: 'Structured Output',
        description: 'Define formato estruturado para resposta',
        effectiveness: 0.85,
      });
    }

    if (prompt.includes('Exemplos') || prompt.includes('Entrada')) {
      techniques.push({
        technique: 'Few-Shot Learning',
        description: 'Fornece exemplos de entrada e saída',
        effectiveness: 0.87,
      });
    }

    if (prompt.includes('evidências') || prompt.includes('justifique')) {
      techniques.push({
        technique: 'Reasoning Emphasis',
        description: 'Enfatiza a importância do raciocínio',
        effectiveness: 0.89,
      });
    }

    return techniques;
  }

  private static calculateExpectedImprovement(techniques: PromptOptimization[]): number {
    if (techniques.length === 0) return 0;

    // Calcular melhoria combinada
    const baseImprovement = 0.75; // 75% de baseline
    const techniqueBoost = techniques.reduce((sum, t) => sum + (t.effectiveness - 0.75), 0) / techniques.length;

    return Math.min(0.98, baseImprovement + techniqueBoost);
  }

  static async generateContextualPrompt(
    question: string,
    analysisData: Record<string, any>
  ): Promise<string> {
    const contextPrompt = `
Você é um especialista em análise de Lotofácil com acesso a dados históricos e padrões estatísticos.

Contexto da Análise:
- Números mais frequentes: ${analysisData.mostFrequent?.join(', ') || 'N/A'}
- Números menos frequentes: ${analysisData.leastFrequent?.join(', ') || 'N/A'}
- Confiança do modelo: ${analysisData.modelConfidence || 'N/A'}
- Período analisado: ${analysisData.period || 'N/A'}

Pergunta do Usuário: ${question}

Por favor, forneça uma análise detalhada considerando:
1. Padrões estatísticos identificados
2. Tendências históricas
3. Recomendações baseadas em dados
4. Nível de confiança de cada recomendação
5. Advertências e limitações da análise

Estruture sua resposta de forma clara e profissional, sem símbolos desnecessários.
    `;

    return contextPrompt;
  }

  static async enhanceWithMetaCognition(
    originalResponse: string,
    question: string
  ): Promise<string> {
    const metaCognitivePrompt = `
Dada a seguinte resposta para a pergunta sobre Lotofácil:

Pergunta: ${question}
Resposta: ${originalResponse}

Por favor, melhore esta resposta considerando:
1. Clareza e precisão da linguagem
2. Completude da análise
3. Confiança nas recomendações
4. Possíveis vieses ou limitações

Forneça uma versão melhorada da resposta.
    `;

    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'Você é um editor especializado em melhorar análises de dados.',
          },
          {
            role: 'user',
            content: metaCognitivePrompt,
          },
        ],
      });

      const content = response.choices[0]?.message?.content;
      return typeof content === 'string' ? content : originalResponse;
    } catch (error) {
      console.error('[AdvancedPrompt] Erro ao aplicar metacognição:', error);
      return originalResponse;
    }
  }
}
