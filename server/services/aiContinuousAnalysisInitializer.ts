import { AIWebhookService } from './aiWebhookService';
import { notifyOwner } from '../_core/notification';

/**
 * Serviço para inicializar e gerenciar análise contínua da IA
 */
export class AIContinuousAnalysisInitializer {
  private static isInitialized = false;
  private static analysisInterval = 60; // minutos
  private static lastAnalysisTime: Date | null = null;
  private static analysisCount = 0;

  /**
   * Inicializar análise contínua (chamado no startup do servidor)
   */
  static async initialize(intervalMinutes: number = 60) {
    if (this.isInitialized) {
      console.log('[AI Analysis] Análise contínua já foi inicializada');
      return;
    }

    this.analysisInterval = intervalMinutes;

    try {
      console.log(`[AI Analysis] Inicializando análise contínua (intervalo: ${intervalMinutes} minutos)`);

      // Iniciar análise contínua
      await AIWebhookService.startContinuousAnalysis(intervalMinutes);

      this.isInitialized = true;
      this.lastAnalysisTime = new Date();

      // Notificar proprietário
      await notifyOwner({
        title: 'Análise Contínua Iniciada',
        content: `A IA começou a analisar o aplicativo automaticamente a cada ${intervalMinutes} minutos.`,
      });

      console.log('[AI Analysis] Análise contínua inicializada com sucesso');
    } catch (error) {
      console.error('[AI Analysis] Erro ao inicializar análise contínua:', error);
      throw error;
    }
  }

  /**
   * Parar análise contínua
   */
  static async stop() {
    if (!this.isInitialized) {
      console.log('[AI Analysis] Análise contínua não está ativa');
      return;
    }

    try {
      AIWebhookService.stopContinuousAnalysis();
      this.isInitialized = false;

      console.log('[AI Analysis] Análise contínua parada');
    } catch (error) {
      console.error('[AI Analysis] Erro ao parar análise contínua:', error);
      throw error;
    }
  }

  /**
   * Obter status da análise contínua
   */
  static getStatus() {
    return {
      isInitialized: this.isInitialized,
      isRunning: this.isInitialized,
      analysisInterval: this.analysisInterval,
      lastAnalysisTime: this.lastAnalysisTime?.toISOString() || null,
      analysisCount: this.analysisCount,
      webhookStatus: AIWebhookService.getWebhookStatus(),
    };
  }

  /**
   * Alterar intervalo de análise
   */
  static async changeInterval(newIntervalMinutes: number) {
    if (newIntervalMinutes < 5) {
      throw new Error('Intervalo mínimo é 5 minutos');
    }

    try {
      // Parar análise atual
      if (this.isInitialized) {
        AIWebhookService.stopContinuousAnalysis();
      }

      this.analysisInterval = newIntervalMinutes;

      // Reiniciar com novo intervalo
      await AIWebhookService.startContinuousAnalysis(newIntervalMinutes);

      console.log(`[AI Analysis] Intervalo alterado para ${newIntervalMinutes} minutos`);

      return {
        status: 'changed',
        newInterval: newIntervalMinutes,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('[AI Analysis] Erro ao alterar intervalo:', error);
      throw error;
    }
  }

  /**
   * Executar análise manualmente
   */
  static async runNow() {
    try {
      console.log('[AI Analysis] Executando análise manual');

      const result = await AIWebhookService.performAnalysis();

      this.lastAnalysisTime = new Date();
      this.analysisCount++;

      return {
        status: 'completed',
        analysisCount: this.analysisCount,
        result,
      };
    } catch (error) {
      console.error('[AI Analysis] Erro ao executar análise manual:', error);
      throw error;
    }
  }

  /**
   * Obter histórico de análises
   */
  static getAnalysisHistory() {
    return {
      totalAnalyses: this.analysisCount,
      lastAnalysis: this.lastAnalysisTime?.toISOString() || null,
      nextAnalysis: this.calculateNextAnalysisTime(),
      status: this.isInitialized ? 'active' : 'inactive',
    };
  }

  /**
   * Calcular próxima análise
   */
  private static calculateNextAnalysisTime(): string | null {
    if (!this.lastAnalysisTime || !this.isInitialized) {
      return null;
    }

    const nextTime = new Date(this.lastAnalysisTime.getTime() + this.analysisInterval * 60 * 1000);
    return nextTime.toISOString();
  }

  /**
   * Obter recomendações da análise
   */
  static async getLatestRecommendations() {
    try {
      return await AIWebhookService.generateRecommendations();
    } catch (error) {
      console.error('[AI Analysis] Erro ao obter recomendações:', error);
      throw error;
    }
  }

  /**
   * Detectar anomalias
   */
  static async detectAnomalies() {
    try {
      return await AIWebhookService.detectAnomalies();
    } catch (error) {
      console.error('[AI Analysis] Erro ao detectar anomalias:', error);
      throw error;
    }
  }
}
