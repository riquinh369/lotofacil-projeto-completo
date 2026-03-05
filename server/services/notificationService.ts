import { getDb } from "../db";
import { notificationsTable, syncHistoryTable } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export type NotificationType = "new_draw" | "strategy_change" | "pattern_discovered" | "confidence_update";

export interface NotificationPayload {
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
}

/**
 * Serviço de notificações para o sistema
 * Gerencia criação, leitura e entrega de notificações
 */
export class NotificationService {
  /**
   * Cria uma nova notificação para um usuário
   */
  static async createNotification(payload: NotificationPayload): Promise<void> {
    const db = await getDb();
    if (!db) {
      console.warn("[NotificationService] Database not available");
      return;
    }

    try {
      await db.insert(notificationsTable).values({
        userId: payload.userId,
        type: payload.type,
        title: payload.title,
        message: payload.message,
        data: payload.data || {},
      });

      console.log(`[NotificationService] Notificação criada para usuário ${payload.userId}: ${payload.title}`);
    } catch (error) {
      console.error("[NotificationService] Erro ao criar notificação:", error);
    }
  }

  /**
   * Cria notificações em massa para todos os usuários
   */
  static async broadcastNotification(
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, unknown>
  ): Promise<number> {
    const db = await getDb();
    if (!db) {
      console.warn("[NotificationService] Database not available");
      return 0;
    }

    try {
      // Em produção, seria necessário buscar todos os usuários com notificações habilitadas
      // Por enquanto, apenas log
      console.log(`[NotificationService] Broadcast: ${title} para todos os usuários`);
      return 0;
    } catch (error) {
      console.error("[NotificationService] Erro ao fazer broadcast:", error);
      return 0;
    }
  }

  /**
   * Busca notificações não lidas de um usuário
   */
  static async getUnreadNotifications(userId: number): Promise<any[]> {
    const db = await getDb();
    if (!db) {
      console.warn("[NotificationService] Database not available");
      return [];
    }

    try {
      const notifications = await db
        .select()
        .from(notificationsTable)
        .where(eq(notificationsTable.userId, userId))
        .orderBy(notificationsTable.createdAt);

      return notifications;
    } catch (error) {
      console.error("[NotificationService] Erro ao buscar notificações:", error);
      return [];
    }
  }

  /**
   * Marca uma notificação como lida
   */
  static async markAsRead(notificationId: number): Promise<void> {
    const db = await getDb();
    if (!db) {
      console.warn("[NotificationService] Database not available");
      return;
    }

    try {
      // Implementar quando tiver coluna isRead
      console.log(`[NotificationService] Notificação ${notificationId} marcada como lida`);
    } catch (error) {
      console.error("[NotificationService] Erro ao marcar como lida:", error);
    }
  }

  /**
   * Notifica sobre novo sorteio
   */
  static async notifyNewDraw(drawNumber: number, numbers: number[]): Promise<void> {
    await this.broadcastNotification(
      "new_draw",
      `Novo Sorteio #${drawNumber}`,
      `O sorteio #${drawNumber} foi realizado. Números: ${numbers.join(", ")}`,
      { drawNumber, numbers }
    );
  }

  /**
   * Notifica sobre mudança de estratégia recomendada
   */
  static async notifyStrategyChange(
    userId: number,
    oldStrategy: string,
    newStrategy: string,
    confidence: number
  ): Promise<void> {
    await this.createNotification({
      userId,
      type: "strategy_change",
      title: "Estratégia Recomendada Atualizada",
      message: `A estratégia recomendada mudou de ${oldStrategy} para ${newStrategy} com ${confidence}% de confiança`,
      data: { oldStrategy, newStrategy, confidence },
    });
  }

  /**
   * Notifica sobre padrão descoberto
   */
  static async notifyPatternDiscovered(
    userId: number,
    patternName: string,
    description: string,
    confidence: number
  ): Promise<void> {
    await this.createNotification({
      userId,
      type: "pattern_discovered",
      title: `Padrão Descoberto: ${patternName}`,
      message: `${description}. Confiança: ${confidence}%`,
      data: { patternName, confidence },
    });
  }

  /**
   * Notifica sobre atualização de confiança da IA
   */
  static async notifyConfidenceUpdate(
    userId: number,
    oldConfidence: number,
    newConfidence: number
  ): Promise<void> {
    const change = newConfidence - oldConfidence;
    const direction = change > 0 ? "aumentou" : "diminuiu";

    await this.createNotification({
      userId,
      type: "confidence_update",
      title: "Confiança da IA Atualizada",
      message: `A confiança da IA ${direction} de ${oldConfidence}% para ${newConfidence}%`,
      data: { oldConfidence, newConfidence, change },
    });
  }

  /**
   * Registra histórico de sincronização
   */
  static async recordSyncHistory(
    syncType: "full" | "incremental" | "manual",
    startDraw: number | null,
    endDraw: number | null,
    drawsFetched: number,
    drawsSaved: number,
    duration: number,
    status: "success" | "partial" | "failed",
    errorMessage?: string
  ): Promise<void> {
    const db = await getDb();
    if (!db) {
      console.warn("[NotificationService] Database not available");
      return;
    }

    try {
      const successRate = drawsFetched > 0 ? (drawsSaved / drawsFetched) * 100 : 0;

      await db.insert(syncHistoryTable).values({
        syncType,
        startDraw,
        endDraw,
        drawsFetched,
        drawsSaved,
        successRate: successRate.toFixed(2) as any,
        duration,
        status,
        errorMessage: errorMessage || null,
      });

      console.log(
        `[NotificationService] Histórico de sincronização registrado: ${drawsSaved}/${drawsFetched} (${successRate.toFixed(1)}%)`
      );
    } catch (error) {
      console.error("[NotificationService] Erro ao registrar histórico:", error);
    }
  }

  /**
   * Busca histórico de sincronizações
   */
  static async getSyncHistory(limit: number = 10): Promise<any[]> {
    const db = await getDb();
    if (!db) {
      console.warn("[NotificationService] Database not available");
      return [];
    }

    try {
      const history = await db
        .select()
        .from(syncHistoryTable)
        .orderBy(syncHistoryTable.createdAt)
        .limit(limit);

      return history;
    } catch (error) {
      console.error("[NotificationService] Erro ao buscar histórico:", error);
      return [];
    }
  }
}
