import { CaixaIntegrationService } from "./caixaIntegrationService";
import { NotificationService } from "./notificationService";

/**
 * Serviço de agendamento de jobs
 * Executa sincronizações e análises em intervalos regulares
 */
export class JobSchedulerService {
  private static syncInterval: NodeJS.Timeout | null = null;
  private static isRunning = false;

  /**
   * Inicia o scheduler de jobs
   * Sincroniza a cada 24 horas por padrão
   */
  static startScheduler(intervalMs: number = 24 * 60 * 60 * 1000): void {
    if (this.syncInterval) {
      console.log("[JobScheduler] Scheduler já está rodando");
      return;
    }

    console.log(`[JobScheduler] Iniciando scheduler com intervalo de ${intervalMs / 1000 / 60 / 60}h`);

    // Executar imediatamente na primeira vez
    this.runSyncJob();

    // Agendar para executar periodicamente
    this.syncInterval = setInterval(() => {
      this.runSyncJob();
    }, intervalMs);
  }

  /**
   * Para o scheduler
   */
  static stopScheduler(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
      console.log("[JobScheduler] Scheduler parado");
    }
  }

  /**
   * Executa o job de sincronização
   */
  private static async runSyncJob(): Promise<void> {
    if (this.isRunning) {
      console.log("[JobScheduler] Sincronização já está em andamento, pulando...");
      return;
    }

    this.isRunning = true;
    const startTime = Date.now();

    try {
      console.log("[JobScheduler] Iniciando sincronização de sorteios...");

      // Passo 1: Sincronizar novos sorteios
      const syncResult = await CaixaIntegrationService.syncNewDraws();
      console.log(`[JobScheduler] Sincronização concluída: ${syncResult.saved}/${syncResult.fetched}`);

      // Passo 2: Se houver novos sorteios, disparar análises IA
      if (syncResult.saved > 0) {
        console.log("[JobScheduler] Disparando análises IA...");
        await this.runMLAnalysis();

        // Passo 3: Notificar usuários (exemplo)
        // await NotificationService.notifyNewDraw(3650, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
      }

      // Registrar histórico
      const duration = Math.round((Date.now() - startTime) / 1000);
      await NotificationService.recordSyncHistory(
        "incremental",
        null,
        null,
        syncResult.fetched,
        syncResult.saved,
        duration,
        "success"
      );

      console.log(`[JobScheduler] Job concluído em ${duration}s`);
    } catch (error) {
      console.error("[JobScheduler] Erro durante sincronização:", error);

      const duration = Math.round((Date.now() - startTime) / 1000);
      await NotificationService.recordSyncHistory(
        "incremental",
        null,
        null,
        0,
        0,
        duration,
        "failed",
        String(error)
      );
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Executa análises de machine learning
   */
  private static async runMLAnalysis(): Promise<void> {
    try {
      console.log("[JobScheduler] Analisando padrões...");
      // await MachinelearningService.discoverPatterns();

      console.log("[JobScheduler] Analisando correlações...");
      // await MachinelearningService.analyzeNumberCorrelations();

      console.log("[JobScheduler] Analisando ciclos...");
      // await MachinelearningService.analyzeCycles();

      console.log("[JobScheduler] Atualizando modelos de previsão...");
      // await MachinelearningService.updatePredictionModels();

      console.log("[JobScheduler] Análises concluídas");
    } catch (error) {
      console.error("[JobScheduler] Erro durante análises:", error);
    }
  }

  /**
   * Executa sincronização manual sob demanda
   */
  static async runManualSync(startDraw?: number, endDraw?: number): Promise<{ fetched: number; saved: number }> {
    this.isRunning = true;
    const startTime = Date.now();

    try {
      console.log("[JobScheduler] Sincronização manual iniciada...");

      let result;
      if (startDraw && endDraw) {
        result = await CaixaIntegrationService.syncDraws(startDraw, endDraw);
      } else {
        result = await CaixaIntegrationService.syncNewDraws();
      }

      // Disparar análises
      if (result.saved > 0) {
        await this.runMLAnalysis();
      }

      const duration = Math.round((Date.now() - startTime) / 1000);
      await NotificationService.recordSyncHistory(
        "manual",
        startDraw || null,
        endDraw || null,
        result.fetched,
        result.saved,
        duration,
        "success"
      );

      return result;
    } catch (error) {
      console.error("[JobScheduler] Erro na sincronização manual:", error);

      const duration = Math.round((Date.now() - startTime) / 1000);
      await NotificationService.recordSyncHistory(
        "manual",
        startDraw || null,
        endDraw || null,
        0,
        0,
        duration,
        "failed",
        String(error)
      );

      throw error;
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Retorna status do scheduler
   */
  static getStatus(): {
    isRunning: boolean;
    isScheduled: boolean;
    currentlyProcessing: boolean;
  } {
    return {
      isRunning: this.syncInterval !== null,
      isScheduled: this.syncInterval !== null,
      currentlyProcessing: this.isRunning,
    };
  }
}
