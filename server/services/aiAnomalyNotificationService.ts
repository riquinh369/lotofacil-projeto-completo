import { notifyOwner } from '../_core/notification';
import { AIWebhookService } from './aiWebhookService';

/**
 * Serviço para notificar sobre anomalias detectadas
 */
export class AIAnomalyNotificationService {
  private static notificationHistory: any[] = [];
  private static notificationPreferences = {
    highSeverity: true,
    mediumSeverity: true,
    lowSeverity: false,
    criticalOpportunities: true,
  };

  /**
   * Detectar e notificar anomalias
   */
  static async detectAndNotify() {
    try {
      const anomalies = await AIWebhookService.detectAnomalies();

      if (anomalies.length === 0) {
        return { notified: false, count: 0 };
      }

      // Filtrar por preferências
      const notifiableAnomalies = anomalies.filter((a) => {
        if (a.severity === 'high' && this.notificationPreferences.highSeverity) return true;
        if (a.severity === 'medium' && this.notificationPreferences.mediumSeverity) return true;
        if (a.severity === 'low' && this.notificationPreferences.lowSeverity) return true;
        return false;
      });

      if (notifiableAnomalies.length === 0) {
        return { notified: false, count: 0 };
      }

      // Agrupar por severidade
      const grouped = this.groupBySeverity(notifiableAnomalies);

      // Enviar notificações
      await this.sendNotifications(grouped);

      // Registrar no histórico
      notifiableAnomalies.forEach((a) => {
        this.notificationHistory.push({
          id: `notification-${Date.now()}`,
          ...a,
          timestamp: new Date().toISOString(),
          notified: true,
        });
      });

      // Manter apenas últimas 500 notificações
      if (this.notificationHistory.length > 500) {
        this.notificationHistory = this.notificationHistory.slice(-500);
      }

      return { notified: true, count: notifiableAnomalies.length };
    } catch (error) {
      console.error('Erro ao detectar e notificar anomalias:', error);
      throw error;
    }
  }

  /**
   * Agrupar anomalias por severidade
   */
  private static groupBySeverity(anomalies: any[]) {
    return {
      high: anomalies.filter((a) => a.severity === 'high'),
      medium: anomalies.filter((a) => a.severity === 'medium'),
      low: anomalies.filter((a) => a.severity === 'low'),
    };
  }

  /**
   * Enviar notificações
   */
  private static async sendNotifications(grouped: any) {
    const messages: string[] = [];

    if (grouped.high.length > 0) {
      messages.push(`🔴 ${grouped.high.length} anomalia(s) CRÍTICA(S):`);
      grouped.high.forEach((a: any) => {
        messages.push(`  • ${a.message}`);
      });
    }

    if (grouped.medium.length > 0) {
      messages.push(`🟡 ${grouped.medium.length} anomalia(s) MÉDIA(S):`);
      grouped.medium.forEach((a: any) => {
        messages.push(`  • ${a.message}`);
      });
    }

    if (grouped.low.length > 0) {
      messages.push(`🟢 ${grouped.low.length} anomalia(s) BAIXA(S):`);
      grouped.low.forEach((a: any) => {
        messages.push(`  • ${a.message}`);
      });
    }

    const content = messages.join('\n');

    await notifyOwner({
      title: 'Anomalias Detectadas pela IA',
      content,
    });
  }

  /**
   * Notificar sobre oportunidades críticas
   */
  static async notifyCriticalOpportunities() {
    if (!this.notificationPreferences.criticalOpportunities) {
      return { notified: false };
    }

    try {
      const recommendations = await AIWebhookService.generateRecommendations();

      if (!recommendations.recommendations) {
        return { notified: false };
      }

      // Extrair oportunidades críticas
      const recText = typeof recommendations.recommendations === 'string' ? recommendations.recommendations : '';
      const criticalOps = this.extractCriticalOpportunities(recText);

      if (criticalOps.length === 0) {
        return { notified: false };
      }

      await notifyOwner({
        title: 'Oportunidades Críticas Detectadas',
        content: `A IA identificou ${criticalOps.length} oportunidade(s) de melhoria crítica:\n\n${(criticalOps as string[]).join('\n')}`,
      });

      return { notified: true, opportunities: criticalOps.length };
    } catch (error) {
      console.error('Erro ao notificar oportunidades:', error);
      throw error;
    }
  }

  /**
   * Extrair oportunidades críticas
   */
  private static extractCriticalOpportunities(recommendations: string): string[] {
    if (typeof recommendations !== 'string') {
      return [];
    }
    const lines = recommendations.split('\n').filter((l) => l.trim().length > 0);
    // Filtrar linhas que parecem ser oportunidades críticas
    return lines
      .filter((l) => l.toLowerCase().includes('crítico') || l.toLowerCase().includes('urgente'))
      .slice(0, 5);
  }

  /**
   * Atualizar preferências de notificação
   */
  static updatePreferences(preferences: Partial<typeof this.notificationPreferences>) {
    this.notificationPreferences = {
      ...this.notificationPreferences,
      ...preferences,
    };

    return {
      status: 'updated',
      preferences: this.notificationPreferences,
    };
  }

  /**
   * Obter preferências
   */
  static getPreferences() {
    return this.notificationPreferences;
  }

  /**
   * Obter histórico de notificações
   */
  static getNotificationHistory(limit: number = 50) {
    return {
      timestamp: new Date().toISOString(),
      total: this.notificationHistory.length,
      limit,
      history: this.notificationHistory.slice(-limit).reverse(),
    };
  }

  /**
   * Limpar histórico antigo
   */
  static clearOldNotifications(hoursOld: number = 24) {
    const cutoffDate = new Date();
    cutoffDate.setHours(cutoffDate.getHours() - hoursOld);

    const beforeCount = this.notificationHistory.length;
    this.notificationHistory = this.notificationHistory.filter((n) => {
      return new Date(n.timestamp) > cutoffDate;
    });

    return {
      removed: beforeCount - this.notificationHistory.length,
      remaining: this.notificationHistory.length,
    };
  }

  /**
   * Obter estatísticas de notificações
   */
  static getStatistics() {
    const byType: Map<string, number> = new Map();
    const bySeverity: Map<string, number> = new Map();

    this.notificationHistory.forEach((n) => {
      // Por tipo
      const typeCount = byType.get(n.type) || 0;
      byType.set(n.type, typeCount + 1);

      // Por severidade
      const sevCount = bySeverity.get(n.severity) || 0;
      bySeverity.set(n.severity, sevCount + 1);
    });

    return {
      timestamp: new Date().toISOString(),
      total: this.notificationHistory.length,
      byType: Object.fromEntries(byType),
      bySeverity: Object.fromEntries(bySeverity),
      preferences: this.notificationPreferences,
    };
  }
}
