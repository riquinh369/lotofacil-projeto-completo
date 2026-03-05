import { invokeLLM } from '../_core/llm';
import { AIKnowledgeService } from './aiKnowledgeService';
import { ImprovementProposalService } from './improvementProposalService';
import { notifyOwner } from '../_core/notification';

/**
 * Serviço de webhooks para análise contínua da IA
 */
export class AIWebhookService {
  private static analysisIntervals: Map<string, NodeJS.Timeout> = new Map();
  private static isAnalyzing = false;

  /**
   * Iniciar análise contínua do aplicativo
   */
  static async startContinuousAnalysis(intervalMinutes: number = 60) {
    if (this.analysisIntervals.has('continuous')) {
      console.log('Análise contínua já está ativa');
      return;
    }

    const intervalMs = intervalMinutes * 60 * 1000;

    const interval = setInterval(async () => {
      try {
        await this.performAnalysis();
      } catch (error) {
        console.error('Erro durante análise contínua:', error);
      }
    }, intervalMs);

    this.analysisIntervals.set('continuous', interval);

    console.log(`Análise contínua iniciada a cada ${intervalMinutes} minutos`);

    // Executar análise inicial
    await this.performAnalysis();
  }

  /**
   * Parar análise contínua
   */
  static stopContinuousAnalysis() {
    const interval = this.analysisIntervals.get('continuous');
    if (interval) {
      clearInterval(interval);
      this.analysisIntervals.delete('continuous');
      console.log('Análise contínua parada');
    }
  }

  /**
   * Executar análise completa do aplicativo
   */
  static async performAnalysis() {
    if (this.isAnalyzing) {
      console.log('Análise já está em andamento');
      return;
    }

    this.isAnalyzing = true;

    try {
      console.log('[AI Webhook] Iniciando análise completa do aplicativo');

      // Obter status da aplicação
      const appStatus = await AIKnowledgeService.getApplicationStatus();

      // Gerar análise com IA
      const analysis = await this.analyzeApplicationState(appStatus);

      // Gerar propostas de melhoria
      const proposals = await ImprovementProposalService.analyzeAndGenerateProposals(
        `Análise automática: ${analysis.summary}`
      );

      // Notificar proprietário
      if (proposals.totalProposals > 0) {
        await notifyOwner({
          title: 'Novas Propostas de Melhoria Geradas',
          content: `A IA gerou ${proposals.totalProposals} propostas de melhoria baseado na análise contínua.\n\nResumo: ${analysis.summary}`,
        });
      }

      console.log(`[AI Webhook] Análise completa. ${proposals.totalProposals} propostas geradas`);

      return {
        timestamp: new Date().toISOString(),
        analysis,
        proposals,
      };
    } catch (error) {
      console.error('[AI Webhook] Erro durante análise:', error);
      throw error;
    } finally {
      this.isAnalyzing = false;
    }
  }

  /**
   * Analisar estado da aplicação com IA
   */
  private static async analyzeApplicationState(appStatus: any) {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em análise de aplicações. Analise o estado da aplicação e identifique:
1. Áreas de melhoria críticas
2. Oportunidades de otimização
3. Riscos potenciais
4. Funcionalidades que podem ser adicionadas

Forneça uma análise concisa e acionável.`,
          },
          {
            role: 'user',
            content: `Estado da aplicação:\n${JSON.stringify(appStatus, null, 2)}`,
          },
        ],
      });

      const analysis =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : 'Análise não disponível';

      return {
        timestamp: new Date().toISOString(),
        summary: analysis,
        appStatus,
      };
    } catch (error) {
      console.error('Erro ao analisar estado:', error);
      throw error;
    }
  }

  /**
   * Webhook para detectar anomalias
   */
  static async detectAnomalies() {
    try {
      const appStatus = await AIKnowledgeService.getApplicationStatus();

      const anomalies: any[] = [];

      // Verificar atividade recente
      if (appStatus.recentActivity.totalDrawsAnalyzed < 100) {
        anomalies.push({
          type: 'low_activity',
          severity: 'low',
          message: `Poucos sorteios analisados: ${appStatus.recentActivity.totalDrawsAnalyzed}`,
        });
      }

      // Verificar se há estratégias
      if (appStatus.strategies.total < 2) {
        anomalies.push({
          type: 'few_strategies',
          severity: 'medium',
          message: `Poucas estratégias disponíveis: ${appStatus.strategies.total}`,
        });
      }

      // Verificar padrões detectados
      if (appStatus.analysis.patterns) {
        const patternCount = Object.keys(appStatus.analysis.patterns).length;
        if (patternCount < 3) {
          anomalies.push({
            type: 'few_patterns',
            severity: 'low',
            message: `Poucos padrões detectados: ${patternCount}`,
          });
        }
      }

      if (anomalies.length > 0) {
        await notifyOwner({
          title: 'Anomalias Detectadas',
          content: `${anomalies.length} anomalia(s) detectada(s):\n${anomalies.map((a) => `- ${a.message}`).join('\n')}`,
        });
      }

      return anomalies;
    } catch (error) {
      console.error('Erro ao detectar anomalias:', error);
      throw error;
    }
  }

  /**
   * Webhook para gerar recomendações
   */
  static async generateRecommendations() {
    try {
      const recommendations = await AIKnowledgeService.generateRecommendations();

      return {
        timestamp: new Date().toISOString(),
        recommendations: recommendations.recommendations,
      };
    } catch (error) {
      console.error('Erro ao gerar recomendações:', error);
      throw error;
    }
  }

  /**
   * Webhook para feedback automático
   */
  static async processFeedback(feedback: {
    proposalId: string;
    success: boolean;
    metrics: any;
    notes?: string;
  }) {
    try {
      // Registrar feedback
      const feedbackRecord: any = {
        proposalId: feedback.proposalId,
        success: feedback.success,
        metrics: feedback.metrics,
        notes: feedback.notes,
        timestamp: new Date().toISOString(),
      };

      // Se falhou, gerar análise de por que falhou
      if (!feedback.success) {
        const response = await invokeLLM({
          messages: [
            {
              role: 'system',
              content: 'Você é um especialista em análise de falhas. Analise por que a mudança falhou e sugira correções.',
            },
            {
              role: 'user',
              content: `Proposta: ${feedback.proposalId}\nMétricas: ${JSON.stringify(feedback.metrics)}\nNotas: ${feedback.notes || 'Nenhuma'}`,
            },
          ],
        });

        const analysis =
          typeof response.choices[0].message.content === 'string'
            ? response.choices[0].message.content
            : 'Análise não disponível';

        feedbackRecord.analysis = analysis;
      }

      return feedbackRecord;
    } catch (error) {
      console.error('Erro ao processar feedback:', error);
      throw error;
    }
  }

  /**
   * Webhook para sincronizar com dados externos
   */
  static async syncExternalData() {
    try {
      console.log('[AI Webhook] Sincronizando dados externos');

      // Aqui você pode adicionar lógica para sincronizar com:
      // - APIs externas
      // - Banco de dados
      // - Serviços de terceiros

      return {
        timestamp: new Date().toISOString(),
        status: 'synced',
        message: 'Dados sincronizados com sucesso',
      };
    } catch (error) {
      console.error('Erro ao sincronizar dados:', error);
      throw error;
    }
  }

  /**
   * Obter status dos webhooks
   */
  static getWebhookStatus() {
    return {
      timestamp: new Date().toISOString(),
      continuousAnalysisActive: this.analysisIntervals.has('continuous'),
      isAnalyzing: this.isAnalyzing,
      activeIntervals: Array.from(this.analysisIntervals.keys()),
    };
  }

  /**
   * Registrar webhook customizado
   */
  static registerCustomWebhook(
    name: string,
    callback: () => Promise<void>,
    intervalMinutes: number = 60
  ) {
    if (this.analysisIntervals.has(name)) {
      console.log(`Webhook ${name} já está registrado`);
      return;
    }

    const intervalMs = intervalMinutes * 60 * 1000;

    const interval = setInterval(async () => {
      try {
        await callback();
      } catch (error) {
        console.error(`Erro no webhook ${name}:`, error);
      }
    }, intervalMs);

    this.analysisIntervals.set(name, interval);
    console.log(`Webhook ${name} registrado`);
  }

  /**
   * Remover webhook customizado
   */
  static removeCustomWebhook(name: string) {
    const interval = this.analysisIntervals.get(name);
    if (interval) {
      clearInterval(interval);
      this.analysisIntervals.delete(name);
      console.log(`Webhook ${name} removido`);
    }
  }
}
