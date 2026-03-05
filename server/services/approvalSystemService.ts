/**
 * Serviço de Sistema de Aprovação Inteligente
 * Gerencia aprovações de ações críticas com whitelist
 */

export interface ApprovalPolicy {
  id: string;
  name: string;
  description: string;
  rules: ApprovalRule[];
  enabled: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ApprovalRule {
  id: string;
  condition: string; // Ex: "priority === 'critical'"
  requiresApproval: boolean;
  autoApproveIfWhitelisted: boolean;
  approvers: string[];
  timeoutMinutes: number;
}

export interface ApprovalRequest {
  id: string;
  decisionId: string;
  type: string;
  priority: string;
  description: string;
  requestedAt: number;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  approvals: Array<{
    approver: string;
    approved: boolean;
    reason?: string;
    timestamp: number;
  }>;
  expiresAt: number;
}

export interface Whitelist {
  id: string;
  name: string;
  description: string;
  tools: string[];
  actions: string[];
  enabled: boolean;
  createdAt: number;
}

/**
 * Sistema de Aprovação Inteligente
 */
export class ApprovalSystemService {
  private static policies: Map<string, ApprovalPolicy> = new Map();
  private static requests: Map<string, ApprovalRequest> = new Map();
  private static whitelists: Map<string, Whitelist> = new Map();

  static {
    // Inicializar política padrão
    this.createDefaultPolicy();
  }

  /**
   * Criar política padrão
   */
  private static createDefaultPolicy(): void {
    const defaultPolicy: ApprovalPolicy = {
      id: 'policy-default',
      name: 'Política Padrão',
      description: 'Política padrão de aprovação',
      rules: [
        {
          id: 'rule-critical',
          condition: "priority === 'critical'",
          requiresApproval: true,
          autoApproveIfWhitelisted: false,
          approvers: ['admin', 'owner'],
          timeoutMinutes: 30,
        },
        {
          id: 'rule-high',
          condition: "priority === 'high'",
          requiresApproval: true,
          autoApproveIfWhitelisted: true,
          approvers: ['admin'],
          timeoutMinutes: 60,
        },
        {
          id: 'rule-medium',
          condition: "priority === 'medium'",
          requiresApproval: false,
          autoApproveIfWhitelisted: true,
          approvers: [],
          timeoutMinutes: 120,
        },
        {
          id: 'rule-low',
          condition: "priority === 'low'",
          requiresApproval: false,
          autoApproveIfWhitelisted: true,
          approvers: [],
          timeoutMinutes: 240,
        },
      ],
      enabled: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.policies.set(defaultPolicy.id, defaultPolicy);
  }

  /**
   * Criar whitelist
   */
  static createWhitelist(
    name: string,
    description: string,
    tools: string[],
    actions: string[]
  ): Whitelist {
    const whitelist: Whitelist = {
      id: `whitelist-${Date.now()}`,
      name,
      description,
      tools,
      actions,
      enabled: true,
      createdAt: Date.now(),
    };

    this.whitelists.set(whitelist.id, whitelist);

    console.log(`[Approval System] Whitelist criada: ${whitelist.id}`);

    return whitelist;
  }

  /**
   * Verificar se ação está na whitelist
   */
  static isWhitelisted(tool: string, action: string): boolean {
    const whitelists = Array.from(this.whitelists.values());
    for (const whitelist of whitelists) {
      if (!whitelist.enabled) continue;

      if (
        whitelist.tools.includes(tool) &&
        whitelist.actions.includes(action)
      ) {
        return true;
      }
    }

    return false;
  }

  /**
   * Criar requisição de aprovação
   */
  static createApprovalRequest(
    decisionId: string,
    type: string,
    priority: string,
    description: string
  ): ApprovalRequest {
    const policy = this.policies.get('policy-default');
    if (!policy) {
      throw new Error('Política padrão não encontrada');
    }

    // Encontrar regra aplicável
    let timeoutMinutes = 120;
    let requiresApproval = false;

    for (const rule of policy.rules) {
      // Simular avaliação da condição
      if (
        (rule.condition.includes('critical') && priority === 'critical') ||
        (rule.condition.includes('high') && priority === 'high') ||
        (rule.condition.includes('medium') && priority === 'medium') ||
        (rule.condition.includes('low') && priority === 'low')
      ) {
        timeoutMinutes = rule.timeoutMinutes;
        requiresApproval = rule.requiresApproval;
        break;
      }
    }

    const request: ApprovalRequest = {
      id: `approval-${Date.now()}`,
      decisionId,
      type,
      priority,
      description,
      requestedAt: Date.now(),
      status: requiresApproval ? 'pending' : 'approved',
      approvals: [],
      expiresAt: Date.now() + timeoutMinutes * 60 * 1000,
    };

    this.requests.set(request.id, request);

    console.log(`[Approval System] Requisição criada: ${request.id}`);

    return request;
  }

  /**
   * Aprovar requisição
   */
  static approveRequest(
    requestId: string,
    approver: string,
    reason?: string
  ): ApprovalRequest {
    const request = this.requests.get(requestId);
    if (!request) {
      throw new Error(`Requisição não encontrada: ${requestId}`);
    }

    request.approvals.push({
      approver,
      approved: true,
      reason,
      timestamp: Date.now(),
    });

    request.status = 'approved';

    console.log(`[Approval System] Requisição aprovada: ${requestId}`);

    return request;
  }

  /**
   * Rejeitar requisição
   */
  static rejectRequest(
    requestId: string,
    approver: string,
    reason: string
  ): ApprovalRequest {
    const request = this.requests.get(requestId);
    if (!request) {
      throw new Error(`Requisição não encontrada: ${requestId}`);
    }

    request.approvals.push({
      approver,
      approved: false,
      reason,
      timestamp: Date.now(),
    });

    request.status = 'rejected';

    console.log(`[Approval System] Requisição rejeitada: ${requestId}`);

    return request;
  }

  /**
   * Obter requisições pendentes
   */
  static getPendingRequests(limit: number = 50): ApprovalRequest[] {
    const pending = Array.from(this.requests.values())
      .filter((r) => r.status === 'pending' && r.expiresAt > Date.now())
      .sort((a, b) => b.requestedAt - a.requestedAt)
      .slice(0, limit);

    return pending;
  }

  /**
   * Obter histórico de requisições
   */
  static getRequestHistory(limit: number = 100, offset: number = 0): {
    requests: ApprovalRequest[];
    total: number;
  } {
    const all = Array.from(this.requests.values()).sort(
      (a, b) => b.requestedAt - a.requestedAt
    );

    return {
      requests: all.slice(offset, offset + limit),
      total: all.length,
    };
  }

  /**
   * Obter estatísticas de aprovação
   */
  static getApprovalStats() {
    const requests = Array.from(this.requests.values());
    const approved = requests.filter((r) => r.status === 'approved').length;
    const rejected = requests.filter((r) => r.status === 'rejected').length;
    const pending = requests.filter((r) => r.status === 'pending').length;
    const expired = requests.filter((r) => r.status === 'expired').length;

    const approvalRate =
      requests.length > 0 ? (approved / (approved + rejected)) * 100 : 0;

    return {
      totalRequests: requests.length,
      approved,
      rejected,
      pending,
      expired,
      approvalRate: Math.round(approvalRate),
      avgTimeToApprove:
        requests.length > 0
          ? requests.reduce((sum, r) => {
              if (r.approvals.length > 0) {
                return (
                  sum +
                  (r.approvals[0].timestamp - r.requestedAt) / 1000 / 60
                );
              }
              return sum;
            }, 0) / requests.length
          : 0,
    };
  }

  /**
   * Obter whitelists
   */
  static getWhitelists(): Whitelist[] {
    return Array.from(this.whitelists.values());
  }

  /**
   * Atualizar whitelist
   */
  static updateWhitelist(
    whitelistId: string,
    tools?: string[],
    actions?: string[]
  ): Whitelist {
    const whitelist = this.whitelists.get(whitelistId);
    if (!whitelist) {
      throw new Error(`Whitelist não encontrada: ${whitelistId}`);
    }

    if (tools) whitelist.tools = tools;
    if (actions) whitelist.actions = actions;

    console.log(`[Approval System] Whitelist atualizada: ${whitelistId}`);

    return whitelist;
  }

  /**
   * Deletar whitelist
   */
  static deleteWhitelist(whitelistId: string): void {
    this.whitelists.delete(whitelistId);
    console.log(`[Approval System] Whitelist deletada: ${whitelistId}`);
  }
}
