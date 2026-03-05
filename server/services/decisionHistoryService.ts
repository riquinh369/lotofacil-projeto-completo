/**
 * Serviço de Histórico de Decisões
 * Rastreia todas as decisões autônomas da IA para auditoria e aprendizado
 */

export interface Decision {
  id: string;
  timestamp: number;
  type: 'analysis' | 'optimization' | 'monitoring' | 'research' | 'improvement';
  context: string;
  reasoning: string;
  tools: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  autoExecute: boolean;
  status: 'pending' | 'approved' | 'rejected' | 'executed' | 'failed';
  result?: any;
  error?: string;
  userApproval?: {
    approved: boolean;
    approvedBy: string;
    approvedAt: number;
    reason?: string;
  };
  executionTime?: number;
  impact?: {
    performance: number; // -100 a 100
    accuracy: number; // -100 a 100
    reliability: number; // -100 a 100
  };
}

export interface DecisionStats {
  totalDecisions: number;
  approvedDecisions: number;
  rejectedDecisions: number;
  executedDecisions: number;
  failedDecisions: number;
  approvalRate: number;
  successRate: number;
  avgExecutionTime: number;
  decisionsByType: Record<string, number>;
  decisionsByPriority: Record<string, number>;
}

export interface DecisionLearning {
  pattern: string;
  frequency: number;
  successRate: number;
  recommendation: string;
}

/**
 * Serviço de Histórico de Decisões
 */
export class DecisionHistoryService {
  private static decisions: Map<string, Decision> = new Map();
  private static stats: DecisionStats = {
    totalDecisions: 0,
    approvedDecisions: 0,
    rejectedDecisions: 0,
    executedDecisions: 0,
    failedDecisions: 0,
    approvalRate: 0,
    successRate: 0,
    avgExecutionTime: 0,
    decisionsByType: {},
    decisionsByPriority: {},
  };

  /**
   * Registrar nova decisão
   */
  static recordDecision(
    type: Decision['type'],
    context: string,
    reasoning: string,
    tools: string[],
    priority: Decision['priority'],
    autoExecute: boolean
  ): Decision {
    const decision: Decision = {
      id: `decision-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      type,
      context,
      reasoning,
      tools,
      priority,
      autoExecute,
      status: 'pending',
    };

    this.decisions.set(decision.id, decision);
    this.updateStats();

    console.log(`[Decision History] Decisão registrada: ${decision.id}`);

    return decision;
  }

  /**
   * Aprovar decisão
   */
  static approveDecision(
    decisionId: string,
    approvedBy: string,
    reason?: string
  ): Decision {
    const decision = this.decisions.get(decisionId);
    if (!decision) {
      throw new Error(`Decisão não encontrada: ${decisionId}`);
    }

    decision.status = 'approved';
    decision.userApproval = {
      approved: true,
      approvedBy,
      approvedAt: Date.now(),
      reason,
    };

    this.updateStats();

    console.log(`[Decision History] Decisão aprovada: ${decisionId}`);

    return decision;
  }

  /**
   * Rejeitar decisão
   */
  static rejectDecision(
    decisionId: string,
    rejectedBy: string,
    reason: string
  ): Decision {
    const decision = this.decisions.get(decisionId);
    if (!decision) {
      throw new Error(`Decisão não encontrada: ${decisionId}`);
    }

    decision.status = 'rejected';
    decision.userApproval = {
      approved: false,
      approvedBy: rejectedBy,
      approvedAt: Date.now(),
      reason,
    };

    this.updateStats();

    console.log(`[Decision History] Decisão rejeitada: ${decisionId}`);

    return decision;
  }

  /**
   * Registrar execução de decisão
   */
  static recordExecution(
    decisionId: string,
    result: any,
    executionTime: number,
    impact?: Decision['impact']
  ): Decision {
    const decision = this.decisions.get(decisionId);
    if (!decision) {
      throw new Error(`Decisão não encontrada: ${decisionId}`);
    }

    decision.status = 'executed';
    decision.result = result;
    decision.executionTime = executionTime;
    decision.impact = impact;

    this.updateStats();

    console.log(`[Decision History] Execução registrada: ${decisionId}`);

    return decision;
  }

  /**
   * Registrar falha de decisão
   */
  static recordFailure(decisionId: string, error: string): Decision {
    const decision = this.decisions.get(decisionId);
    if (!decision) {
      throw new Error(`Decisão não encontrada: ${decisionId}`);
    }

    decision.status = 'failed';
    decision.error = error;

    this.updateStats();

    console.log(`[Decision History] Falha registrada: ${decisionId}`);

    return decision;
  }

  /**
   * Obter histórico de decisões
   */
  static getHistory(
    limit: number = 100,
    offset: number = 0,
    filters?: {
      type?: Decision['type'];
      priority?: Decision['priority'];
      status?: Decision['status'];
    }
  ): {
    decisions: Decision[];
    total: number;
  } {
    let filtered = Array.from(this.decisions.values());

    if (filters?.type) {
      filtered = filtered.filter((d) => d.type === filters.type);
    }

    if (filters?.priority) {
      filtered = filtered.filter((d) => d.priority === filters.priority);
    }

    if (filters?.status) {
      filtered = filtered.filter((d) => d.status === filters.status);
    }

    // Ordenar por timestamp descendente
    filtered.sort((a, b) => b.timestamp - a.timestamp);

    return {
      decisions: filtered.slice(offset, offset + limit),
      total: filtered.length,
    };
  }

  /**
   * Obter decisão específica
   */
  static getDecision(decisionId: string): Decision | undefined {
    return this.decisions.get(decisionId);
  }

  /**
   * Obter estatísticas
   */
  static getStats(): DecisionStats {
    return { ...this.stats };
  }

  /**
   * Obter insights de aprendizado
   */
  static getLearningInsights(): DecisionLearning[] {
    const insights: DecisionLearning[] = [];

    // Analisar padrões de sucesso
    const decisions = Array.from(this.decisions.values());

    // Padrão 1: Decisões de otimização têm alta taxa de sucesso
    const optimizationDecisions = decisions.filter((d) => d.type === 'optimization');
    if (optimizationDecisions.length > 0) {
      const successCount = optimizationDecisions.filter(
        (d) => d.status === 'executed'
      ).length;
      insights.push({
        pattern: 'Decisões de otimização',
        frequency: optimizationDecisions.length,
        successRate: (successCount / optimizationDecisions.length) * 100,
        recommendation: 'Aumentar frequência de decisões de otimização',
      });
    }

    // Padrão 2: Decisões críticas precisam de aprovação
    const criticalDecisions = decisions.filter((d) => d.priority === 'critical');
    if (criticalDecisions.length > 0) {
      const approvedCount = criticalDecisions.filter(
        (d) => d.userApproval?.approved
      ).length;
      insights.push({
        pattern: 'Decisões críticas',
        frequency: criticalDecisions.length,
        successRate: (approvedCount / criticalDecisions.length) * 100,
        recommendation: 'Manter sistema de aprovação para decisões críticas',
      });
    }

    // Padrão 3: Decisões de pesquisa
    const researchDecisions = decisions.filter((d) => d.type === 'research');
    if (researchDecisions.length > 0) {
      const successCount = researchDecisions.filter(
        (d) => d.status === 'executed'
      ).length;
      insights.push({
        pattern: 'Decisões de pesquisa',
        frequency: researchDecisions.length,
        successRate: (successCount / researchDecisions.length) * 100,
        recommendation: 'Pesquisas são efetivas - manter frequência',
      });
    }

    return insights;
  }

  /**
   * Atualizar estatísticas
   */
  private static updateStats(): void {
    const decisions = Array.from(this.decisions.values());

    this.stats.totalDecisions = decisions.length;
    this.stats.approvedDecisions = decisions.filter(
      (d) => d.status === 'approved' || d.status === 'executed'
    ).length;
    this.stats.rejectedDecisions = decisions.filter(
      (d) => d.status === 'rejected'
    ).length;
    this.stats.executedDecisions = decisions.filter(
      (d) => d.status === 'executed'
    ).length;
    this.stats.failedDecisions = decisions.filter(
      (d) => d.status === 'failed'
    ).length;

    this.stats.approvalRate =
      decisions.length > 0
        ? (this.stats.approvedDecisions / decisions.length) * 100
        : 0;

    this.stats.successRate =
      decisions.length > 0
        ? (this.stats.executedDecisions / decisions.length) * 100
        : 0;

    const executedDecisions = decisions.filter((d) => d.executionTime);
    this.stats.avgExecutionTime =
      executedDecisions.length > 0
        ? executedDecisions.reduce((sum, d) => sum + (d.executionTime || 0), 0) /
          executedDecisions.length
        : 0;

    // Contar por tipo
    this.stats.decisionsByType = {};
    decisions.forEach((d) => {
      this.stats.decisionsByType[d.type] =
        (this.stats.decisionsByType[d.type] || 0) + 1;
    });

    // Contar por prioridade
    this.stats.decisionsByPriority = {};
    decisions.forEach((d) => {
      this.stats.decisionsByPriority[d.priority] =
        (this.stats.decisionsByPriority[d.priority] || 0) + 1;
    });
  }

  /**
   * Exportar histórico
   */
  static exportHistory(format: 'json' | 'csv' = 'json'): string {
    const decisions = Array.from(this.decisions.values());

    if (format === 'json') {
      return JSON.stringify(decisions, null, 2);
    } else {
      const headers = [
        'ID',
        'Data',
        'Tipo',
        'Contexto',
        'Prioridade',
        'Status',
        'Tempo (ms)',
      ];
      const rows = decisions.map((d) => [
        d.id,
        new Date(d.timestamp).toISOString(),
        d.type,
        d.context,
        d.priority,
        d.status,
        d.executionTime || '-',
      ]);

      return [headers, ...rows].map((row) => row.join(',')).join('\n');
    }
  }
}
