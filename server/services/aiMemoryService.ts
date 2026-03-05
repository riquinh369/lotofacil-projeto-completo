import { getDb } from '../db';
import { brainConversations, brainMessages, brainThoughtAnalysis } from '../../drizzle/schema';
import { eq, desc, and } from 'drizzle-orm';

/**
 * Serviço para gerenciar memória persistente do Cérebro IA
 * Permite que a IA lembre de conversas anteriores e aprenda com o tempo
 */
export class AIMemoryService {
  /**
   * Obter histórico completo de conversas do usuário
   */
  static async getUserConversationHistory(userId: number, limit: number = 10) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const conversations = await db
      .select()
      .from(brainConversations)
      .where(eq(brainConversations.userId, userId))
      .orderBy(desc(brainConversations.createdAt))
      .limit(limit);

    return conversations;
  }

  /**
   * Obter mensagens de uma conversa específica
   */
  static async getConversationMessages(conversationId: string) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const messages = await db
      .select()
      .from(brainMessages)
      .where(eq(brainMessages.conversationId, conversationId))
      .orderBy(brainMessages.createdAt);

    return messages;
  }

  /**
   * Resumir conversa para economizar tokens
   * Extrai os pontos principais e decisões
   */
  static summarizeConversation(messages: any[]): string {
    if (messages.length === 0) return '';

    const userMessages = messages.filter((m: any) => m.role === 'user');
    const assistantMessages = messages.filter((m: any) => m.role === 'assistant');

    const summary = {
      totalMessages: messages.length,
      userQuestions: userMessages.length,
      assistantResponses: assistantMessages.length,
      keyTopics: this.extractKeyTopics(messages),
      decisions: this.extractDecisions(messages),
      preferences: this.extractPreferences(messages),
      insights: this.extractInsights(messages),
    };

    return JSON.stringify(summary, null, 2);
  }

  /**
   * Extrair tópicos principais da conversa
   */
  private static extractKeyTopics(messages: any[]): string[] {
    const topics = new Set<string>();

    const keywords = [
      'estratégia',
      'frequência',
      'padrão',
      'número',
      'sorteio',
      'análise',
      'recomendação',
      'otimização',
      'melhoria',
      'feedback',
    ];

    messages.forEach((msg: any) => {
      const content = msg.content.toLowerCase();
      keywords.forEach((keyword) => {
        if (content.includes(keyword)) {
          topics.add(keyword);
        }
      });
    });

    return Array.from(topics);
  }

  /**
   * Extrair decisões tomadas durante a conversa
   */
  private static extractDecisions(messages: any[]): string[] {
    const decisions: string[] = [];

    messages.forEach((msg: any) => {
      const content = msg.content;
      if (
        content.includes('escolher') ||
        content.includes('decidir') ||
        content.includes('aplicar') ||
        content.includes('usar')
      ) {
        decisions.push(content.substring(0, 200));
      }
    });

    return decisions;
  }

  /**
   * Extrair preferências do usuário
   */
  private static extractPreferences(messages: any[]): Record<string, unknown> {
    const preferences: Record<string, unknown> = {};

    messages.forEach((msg: any) => {
      const content = msg.content.toLowerCase();

      if (content.includes('gosto') || content.includes('prefiro')) {
        preferences.userPreferences = content.substring(0, 200);
      }

      if (content.includes('risco') || content.includes('conservador')) {
        preferences.riskProfile = 'conservative';
      }

      if (content.includes('agressivo') || content.includes('alto risco')) {
        preferences.riskProfile = 'aggressive';
      }

      if (content.includes('equilibrado') || content.includes('moderado')) {
        preferences.riskProfile = 'balanced';
      }
    });

    return preferences;
  }

  /**
   * Extrair insights e aprendizados
   */
  private static extractInsights(messages: any[]): string[] {
    const insights: string[] = [];

    messages.forEach((msg: any) => {
      if (msg.role === 'assistant' && msg.confidence && msg.confidence > 0.8) {
        insights.push(msg.content.substring(0, 300));
      }
    });

    return insights;
  }

  /**
   * Obter contexto resumido para o prompt da IA
   * Inclui histórico recente + resumos de conversas antigas
   */
  static async getMemoryContext(userId: number): Promise<string> {
    const conversations = await this.getUserConversationHistory(userId, 5);

    if (conversations.length === 0) {
      return 'Nenhum histórico de conversa anterior.';
    }

    let context = '## Histórico de Conversas Anteriores\n\n';

    for (const conv of conversations) {
      const messages = await this.getConversationMessages(conv.conversationId);

      if (messages.length > 0) {
        const summary = this.summarizeConversation(messages);
        context += `### Conversa: ${conv.title || conv.conversationId}\n`;
        context += `Data: ${conv.createdAt}\n`;
        context += `Resumo:\n${summary}\n\n`;
      }
    }

    return context;
  }

  /**
   * Extrair padrões de comportamento do usuário
   */
  static async extractUserPatterns(userId: number): Promise<Record<string, unknown>> {
    const conversations = await this.getUserConversationHistory(userId, 20);
    const patterns: Record<string, unknown> = {
      totalConversations: conversations.length,
      frequencyOfUse: this.calculateUsageFrequency(conversations),
      preferredStrategies: [] as string[],
      commonTopics: [] as string[],
      learningStyle: 'unknown',
    };

    for (const conv of conversations) {
      const messages = await this.getConversationMessages(conv.conversationId);
      const preferences = this.extractPreferences(messages);

      if (preferences.riskProfile) {
        patterns.preferredRiskProfile = preferences.riskProfile;
      }
    }

    return patterns;
  }

  /**
   * Calcular frequência de uso
   */
  private static calculateUsageFrequency(conversations: any[]): string {
    if (conversations.length === 0) return 'none';
    if (conversations.length < 5) return 'low';
    if (conversations.length < 20) return 'medium';
    return 'high';
  }

  /**
   * Obter insights de conversas anteriores
   */
  static async getConversationInsights(userId: number): Promise<string[]> {
    const conversations = await this.getUserConversationHistory(userId, 10);
    const insights: string[] = [];

    for (const conv of conversations) {
      const messages = await this.getConversationMessages(conv.conversationId);
      const convInsights = this.extractInsights(messages);
      insights.push(...convInsights);
    }

    return insights.slice(0, 5); // Top 5 insights
  }

  /**
   * Registrar aprendizado da IA
   */
  static async recordLearning(
    userId: number,
    conversationId: string,
    topic: string,
    learning: string,
    confidence: number
  ): Promise<void> {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Aqui você poderia criar uma tabela de "aiLearnings" para rastrear o que a IA aprendeu
    // Por enquanto, apenas registramos no chainOfThought das mensagens
    console.log(`[AI Learning] User: ${userId}, Topic: ${topic}, Confidence: ${confidence}`);
  }

  /**
   * Obter feedback anterior sobre recomendações
   */
  static async getPreviousFeedback(userId: number, topic: string): Promise<any[]> {
    const conversations = await this.getUserConversationHistory(userId, 10);
    const feedback: any[] = [];

    for (const conv of conversations) {
      const messages = await this.getConversationMessages(conv.conversationId);

      messages.forEach((msg: any) => {
        if (msg.content.toLowerCase().includes(topic.toLowerCase())) {
          feedback.push({
            conversationId: conv.conversationId,
            message: msg.content,
            confidence: msg.confidence,
            date: msg.createdAt,
          });
        }
      });
    }

    return feedback;
  }

  /**
   * Gerar prompt com contexto de memória
   */
  static async generateMemoryAugmentedPrompt(userId: number, basePrompt: string): Promise<string> {
    const memoryContext = await this.getMemoryContext(userId);
    const patterns = await this.extractUserPatterns(userId);
    const insights = await this.getConversationInsights(userId);

    let augmentedPrompt = basePrompt;

    augmentedPrompt += '\n\n## Contexto de Memória\n';
    augmentedPrompt += memoryContext;

    augmentedPrompt += '\n\n## Padrões de Comportamento do Usuário\n';
    augmentedPrompt += JSON.stringify(patterns, null, 2);

    if (insights.length > 0) {
      augmentedPrompt += '\n\n## Insights Anteriores\n';
      insights.forEach((insight, i) => {
        augmentedPrompt += `${i + 1}. ${insight}\n`;
      });
    }

    augmentedPrompt += '\n\n## Instruções de Memória\n';
    augmentedPrompt +=
      'Use o contexto acima para entender melhor o usuário e fornecer recomendações mais personalizadas. ';
    augmentedPrompt +=
      'Lembre-se de conversas anteriores, preferências e padrões ao responder. ';
    augmentedPrompt += 'Melhore continuamente baseado no feedback anterior.';

    return augmentedPrompt;
  }

  /**
   * Limpar contexto antigo para economizar tokens
   */
  static async cleanOldContext(userId: number, daysOld: number = 30): Promise<number> {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    // Aqui você poderia implementar lógica para arquivar ou deletar conversas antigas
    // Por enquanto, apenas retornamos o número de conversas que seriam limpas
    const conversations = await db
      .select()
      .from(brainConversations)
      .where(and(eq(brainConversations.userId, userId)));

    const oldConversations = conversations.filter((c: any) => new Date(c.createdAt) < cutoffDate);

    return oldConversations.length;
  }
}
