import { invokeLLM } from '../_core/llm';

/**
 * Serviço de análise de código para IA identificar oportunidades de melhoria
 */
export class CodeAnalysisService {
  /**
   * Analisar arquivo de código e gerar sugestões de melhoria
   */
  static async analyzeCode(filePath: string, code: string) {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em análise de código. Analise o código fornecido e identifique:
1. Problemas de performance
2. Problemas de segurança
3. Código duplicado
4. Oportunidades de refatoração
5. Padrões de design que podem ser melhorados
6. Testes que faltam

Forneça sugestões práticas e implementáveis.`,
          },
          {
            role: 'user',
            content: `Analise este arquivo: ${filePath}\n\n${code}`,
          },
        ],
      });

      const analysis =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      return {
        filePath,
        analysis,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Erro ao analisar código:', error);
      throw error;
    }
  }

  /**
   * Gerar sugestão de refatoração para um arquivo
   */
  static async generateRefactoringSuggestion(filePath: string, code: string) {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em refatoração de código. Gere uma sugestão de refatoração para melhorar:
- Legibilidade
- Performance
- Manutenibilidade
- Segurança

Forneça o código refatorado com explicação das mudanças.`,
          },
          {
            role: 'user',
            content: `Refatore este arquivo: ${filePath}\n\n${code}`,
          },
        ],
      });

      const suggestion =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      return {
        filePath,
        suggestion,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Erro ao gerar sugestão de refatoração:', error);
      throw error;
    }
  }

  /**
   * Detectar código duplicado em múltiplos arquivos
   */
  static async detectDuplicateCode(files: Array<{ path: string; code: string }>) {
    try {
      const fileList = files.map((f) => `${f.path}:\n${f.code}`).join('\n\n---\n\n');

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em detecção de código duplicado. Identifique:
1. Código duplicado entre arquivos
2. Funções que podem ser consolidadas
3. Componentes que podem ser reutilizados
4. Padrões repetitivos

Forneça sugestões de consolidação.`,
          },
          {
            role: 'user',
            content: `Analise estes arquivos para código duplicado:\n\n${fileList}`,
          },
        ],
      });

      const duplicates =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      return {
        files: files.map((f) => f.path),
        duplicates,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Erro ao detectar código duplicado:', error);
      throw error;
    }
  }

  /**
   * Gerar testes para um arquivo de código
   */
  static async generateTests(filePath: string, code: string) {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em testes. Gere testes abrangentes usando Vitest para o código fornecido.
Inclua:
- Testes unitários
- Testes de casos extremos
- Testes de erro
- Cobertura completa

Forneça o código de teste pronto para usar.`,
          },
          {
            role: 'user',
            content: `Gere testes para este arquivo: ${filePath}\n\n${code}`,
          },
        ],
      });

      const tests =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      return {
        filePath,
        tests,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Erro ao gerar testes:', error);
      throw error;
    }
  }

  /**
   * Analisar performance de um serviço
   */
  static async analyzePerformance(serviceName: string, code: string) {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em otimização de performance. Analise o código e identifique:
1. Gargalos de performance
2. Consultas de banco de dados ineficientes
3. Loops desnecessários
4. Operações que podem ser paralelizadas
5. Cache que pode ser implementado

Forneça sugestões de otimização com estimativa de melhoria.`,
          },
          {
            role: 'user',
            content: `Analise a performance deste serviço: ${serviceName}\n\n${code}`,
          },
        ],
      });

      const analysis =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      return {
        serviceName,
        analysis,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Erro ao analisar performance:', error);
      throw error;
    }
  }

  /**
   * Gerar sugestões de segurança
   */
  static async analyzeSecurity(filePath: string, code: string) {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em segurança de código. Identifique:
1. Vulnerabilidades de segurança
2. Inputs não validados
3. SQL injection potencial
4. XSS potencial
5. Exposição de dados sensíveis
6. Falta de autenticação/autorização

Forneça sugestões de correção com prioridade.`,
          },
          {
            role: 'user',
            content: `Analise a segurança deste arquivo: ${filePath}\n\n${code}`,
          },
        ],
      });

      const analysis =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      return {
        filePath,
        analysis,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Erro ao analisar segurança:', error);
      throw error;
    }
  }

  /**
   * Gerar proposta de nova funcionalidade baseado em análise
   */
  static async suggestNewFeature(appDescription: string, currentCode: string) {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em desenvolvimento de software. Baseado na descrição do aplicativo e código atual, sugira:
1. Novas funcionalidades que agregariam valor
2. Melhorias de UX
3. Integrações que faltam
4. Otimizações de performance
5. Funcionalidades de IA que podem ser adicionadas

Forneça sugestões práticas e implementáveis com estimativa de esforço.`,
          },
          {
            role: 'user',
            content: `Aplicativo: ${appDescription}\n\nCódigo atual:\n${currentCode}`,
          },
        ],
      });

      const suggestions =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      return {
        suggestions,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Erro ao sugerir nova funcionalidade:', error);
      throw error;
    }
  }
}
