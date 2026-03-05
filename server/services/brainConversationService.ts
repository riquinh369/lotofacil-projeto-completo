import { getDb } from '../db';
import {
  brainConversations,
  brainMessages,
  brainThoughtAnalysis,
  type InsertBrainConversation,
  type InsertBrainMessage,
  type InsertBrainThoughtAnalysis,
} from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

export class BrainConversationService {
  /**
   * Criar nova conversa
   */
  static async createConversation(
    userId: number,
    conversationId: string,
    title?: string
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const conversation: InsertBrainConversation = {
      userId,
      conversationId,
      title: title || `Conversa ${new Date().toLocaleDateString('pt-BR')}`,
      messageCount: 0,
    };

    const result = await db.insert(brainConversations).values(conversation);
    return result;
  }

  /**
   * Obter conversa por ID
   */
  static async getConversation(conversationId: string) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const conversation = await db
      .select()
      .from(brainConversations)
      .where(eq(brainConversations.conversationId, conversationId))
      .limit(1);

    return conversation[0] || null;
  }

  /**
   * Listar conversas do usuário
   */
  static async listUserConversations(userId: number) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const conversations = await db
      .select()
      .from(brainConversations)
      .where(eq(brainConversations.userId, userId))
      .limit(50);

    return conversations;
  }

  /**
   * Adicionar mensagem à conversa
   */
  static async addMessage(
    conversationId: string,
    role: 'user' | 'assistant',
    content: string,
    confidence?: number,
    chainOfThought?: Record<string, unknown>
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const message: InsertBrainMessage = {
      conversationId,
      role,
      content,
      confidence: confidence ? confidence.toString() : undefined,
      chainOfThought,
      modelVersion: '1.0',
    };

    const result = await db.insert(brainMessages).values(message);

    // Atualizar contador de mensagens
    await db
      .update(brainConversations)
      .set({
        messageCount: 1,
        updatedAt: new Date(),
      })
      .where(eq(brainConversations.conversationId, conversationId));

    return result;
  }

  /**
   * Obter mensagens da conversa
   */
  static async getMessages(conversationId: string) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const messages = await db
      .select()
      .from(brainMessages)
      .where(eq(brainMessages.conversationId, conversationId));

    return messages;
  }

  /**
   * Adicionar análise de pensamento
   */
  static async addThoughtAnalysis(
    messageId: number,
    conversationId: string,
    step: number,
    description: string,
    calculation?: Record<string, unknown>,
    confidence?: number,
    reasoning?: string
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const analysis: InsertBrainThoughtAnalysis = {
      messageId,
      conversationId,
      step,
      description,
      calculation,
      confidence: confidence ? confidence.toString() : undefined,
      reasoning,
    };

    const result = await db.insert(brainThoughtAnalysis).values(analysis);
    return result;
  }

  /**
   * Obter análises de pensamento de uma mensagem
   */
  static async getThoughtAnalysis(messageId: number) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const analyses = await db
      .select()
      .from(brainThoughtAnalysis)
      .where(eq(brainThoughtAnalysis.messageId, messageId));

    return analyses;
  }

  /**
   * Deletar conversa
   */
  static async deleteConversation(conversationId: string) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    // Deletar mensagens
    await db
      .delete(brainMessages)
      .where(eq(brainMessages.conversationId, conversationId));

    // Deletar análises de pensamento
    await db
      .delete(brainThoughtAnalysis)
      .where(eq(brainThoughtAnalysis.conversationId, conversationId));

    // Deletar conversa
    const result = await db
      .delete(brainConversations)
      .where(eq(brainConversations.conversationId, conversationId));

    return result;
  }

  /**
   * Obter estatísticas da conversa
   */
  static async getConversationStats(conversationId: string) {
    const conversation = await this.getConversation(conversationId);
    if (!conversation) return null;

    const messages = await this.getMessages(conversationId);
    const userMessages = messages.filter((m: any) => m.role === 'user');
    const assistantMessages = messages.filter((m: any) => m.role === 'assistant');

    const avgConfidence =
      assistantMessages.length > 0
        ? assistantMessages.reduce((sum: number, m: any) => sum + (m.confidence || 0), 0) /
          assistantMessages.length
        : 0;

    return {
      conversationId,
      title: conversation.title,
      totalMessages: messages.length,
      userMessages: userMessages.length,
      assistantMessages: assistantMessages.length,
      averageConfidence: avgConfidence,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
    };
  }
}
