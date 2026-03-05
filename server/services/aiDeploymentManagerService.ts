import { AIShellExecutorService } from './aiShellExecutorService';

export interface DeploymentConfig {
  environment: 'development' | 'staging' | 'production';
  branch: string;
  buildCommand: string;
  deployCommand: string;
  healthCheckUrl?: string;
  rollbackOnFailure: boolean;
}

export interface DeploymentResult {
  id: string;
  status: 'pending' | 'in_progress' | 'success' | 'failed' | 'rolled_back';
  environment: string;
  timestamp: number;
  duration: number;
  logs: string[];
  error?: string;
  previousVersion?: string;
  currentVersion?: string;
}

export class AIDeploymentManagerService {
  private static deploymentHistory: DeploymentResult[] = [];
  private static readonly MAX_HISTORY = 100;
  private static currentDeployment: DeploymentResult | null = null;

  /**
   * Iniciar deploy
   */
  static async startDeployment(config: DeploymentConfig): Promise<DeploymentResult> {
    const deploymentId = `deploy-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    const deployment: DeploymentResult = {
      id: deploymentId,
      status: 'pending',
      environment: config.environment,
      timestamp: Date.now(),
      duration: 0,
      logs: [],
    };

    this.currentDeployment = deployment;

    try {
      deployment.status = 'in_progress';
      deployment.logs.push(`[${new Date().toISOString()}] Iniciando deploy para ${config.environment}`);

      // Executar build
      deployment.logs.push(`[${new Date().toISOString()}] Executando build...`);
      const buildResult = await AIShellExecutorService.executeCommand(config.buildCommand);

      if (buildResult.exitCode !== 0) {
        throw new Error(`Build falhou: ${buildResult.stderr}`);
      }

      deployment.logs.push(`[${new Date().toISOString()}] Build concluído com sucesso`);
      deployment.logs.push(...buildResult.stdout.split('\n').filter(l => l.trim()));

      // Executar deploy
      deployment.logs.push(`[${new Date().toISOString()}] Executando deploy...`);
      const deployResult = await AIShellExecutorService.executeCommand(config.deployCommand);

      if (deployResult.exitCode !== 0) {
        throw new Error(`Deploy falhou: ${deployResult.stderr}`);
      }

      deployment.logs.push(`[${new Date().toISOString()}] Deploy concluído com sucesso`);
      deployment.logs.push(...deployResult.stdout.split('\n').filter(l => l.trim()));

      // Health check
      if (config.healthCheckUrl) {
        deployment.logs.push(`[${new Date().toISOString()}] Executando health check...`);
        const healthOk = await this.performHealthCheck(config.healthCheckUrl);

        if (!healthOk) {
          throw new Error('Health check falhou');
        }

        deployment.logs.push(`[${new Date().toISOString()}] Health check passou`);
      }

      deployment.status = 'success';
      deployment.currentVersion = deploymentId;
      deployment.logs.push(`[${new Date().toISOString()}] Deploy finalizado com sucesso`);
    } catch (error) {
      deployment.status = 'failed';
      deployment.error = (error as Error).message;
      deployment.logs.push(`[${new Date().toISOString()}] ERRO: ${(error as Error).message}`);

      // Rollback se configurado
      if (config.rollbackOnFailure && deployment.previousVersion) {
        deployment.logs.push(`[${new Date().toISOString()}] Iniciando rollback...`);
        await this.rollback(deployment.previousVersion);
        deployment.status = 'rolled_back';
        deployment.logs.push(`[${new Date().toISOString()}] Rollback concluído`);
      }
    } finally {
      deployment.duration = Date.now() - deployment.timestamp;
      this.addToHistory(deployment);
      this.currentDeployment = null;
    }

    return deployment;
  }

  /**
   * Executar health check
   */
  private static async performHealthCheck(url: string): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Rollback para versão anterior
   */
  static async rollback(version: string): Promise<DeploymentResult> {
    const rollbackId = `rollback-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    const rollback: DeploymentResult = {
      id: rollbackId,
      status: 'in_progress',
      environment: 'production',
      timestamp: Date.now(),
      duration: 0,
      logs: [`[${new Date().toISOString()}] Iniciando rollback para ${version}`],
      previousVersion: version,
    };

    try {
      const result = await AIShellExecutorService.executeCommand(
        `git checkout ${version} && pnpm build && pnpm deploy`
      );

      if (result.exitCode !== 0) {
        throw new Error(`Rollback falhou: ${result.stderr}`);
      }

      rollback.status = 'success';
      rollback.logs.push(`[${new Date().toISOString()}] Rollback concluído com sucesso`);
    } catch (error) {
      rollback.status = 'failed';
      rollback.error = (error as Error).message;
      rollback.logs.push(`[${new Date().toISOString()}] ERRO: ${(error as Error).message}`);
    } finally {
      rollback.duration = Date.now() - rollback.timestamp;
      this.addToHistory(rollback);
    }

    return rollback;
  }

  /**
   * Obter status do deploy atual
   */
  static getCurrentDeployment(): DeploymentResult | null {
    return this.currentDeployment;
  }

  /**
   * Obter histórico de deploys
   */
  static getDeploymentHistory(limit: number = 20): DeploymentResult[] {
    return this.deploymentHistory.slice(-limit).reverse();
  }

  /**
   * Obter deploy por ID
   */
  static getDeploymentById(id: string): DeploymentResult | undefined {
    return this.deploymentHistory.find((d) => d.id === id);
  }

  /**
   * Obter últimos deploys bem-sucedidos
   */
  static getSuccessfulDeployments(limit: number = 10): DeploymentResult[] {
    return this.deploymentHistory
      .filter((d) => d.status === 'success')
      .slice(-limit)
      .reverse();
  }

  /**
   * Obter últimos deploys com falha
   */
  static getFailedDeployments(limit: number = 10): DeploymentResult[] {
    return this.deploymentHistory
      .filter((d) => d.status === 'failed' || d.status === 'rolled_back')
      .slice(-limit)
      .reverse();
  }

  /**
   * Obter estatísticas de deploy
   */
  static getStatistics() {
    const total = this.deploymentHistory.length;
    const successful = this.deploymentHistory.filter((d) => d.status === 'success').length;
    const failed = this.deploymentHistory.filter((d) => d.status === 'failed').length;
    const rolledBack = this.deploymentHistory.filter((d) => d.status === 'rolled_back').length;

    const avgDuration =
      this.deploymentHistory.length > 0
        ? this.deploymentHistory.reduce((sum, d) => sum + d.duration, 0) /
          this.deploymentHistory.length
        : 0;

    const successRate = total > 0 ? (successful / total) * 100 : 0;

    return {
      total,
      successful,
      failed,
      rolledBack,
      avgDuration,
      successRate,
    };
  }

  /**
   * Limpar histórico
   */
  static clearHistory(): void {
    this.deploymentHistory = [];
  }

  /**
   * Adicionar ao histórico
   */
  private static addToHistory(deployment: DeploymentResult): void {
    this.deploymentHistory.push(deployment);

    if (this.deploymentHistory.length > this.MAX_HISTORY) {
      this.deploymentHistory = this.deploymentHistory.slice(-this.MAX_HISTORY);
    }
  }

  /**
   * Validar configuração de deploy
   */
  static validateConfig(config: DeploymentConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!config.environment) {
      errors.push('Environment é obrigatório');
    }

    if (!config.branch) {
      errors.push('Branch é obrigatório');
    }

    if (!config.buildCommand) {
      errors.push('Build command é obrigatório');
    }

    if (!config.deployCommand) {
      errors.push('Deploy command é obrigatório');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Gerar relatório de deploy
   */
  static generateDeploymentReport(): string {
    const stats = this.getStatistics();
    const recentDeployments = this.getDeploymentHistory(5);

    let report = '# Relatório de Deployments\n\n';
    report += '## Estatísticas\n';
    report += `- Total de deployments: ${stats.total}\n`;
    report += `- Bem-sucedidos: ${stats.successful}\n`;
    report += `- Falhados: ${stats.failed}\n`;
    report += `- Rolled back: ${stats.rolledBack}\n`;
    report += `- Taxa de sucesso: ${stats.successRate.toFixed(2)}%\n`;
    report += `- Duração média: ${(stats.avgDuration / 1000).toFixed(2)}s\n\n`;

    report += '## Últimos Deployments\n';
    recentDeployments.forEach((d) => {
      report += `\n### ${d.id}\n`;
      report += `- Status: ${d.status}\n`;
      report += `- Environment: ${d.environment}\n`;
      report += `- Data: ${new Date(d.timestamp).toISOString()}\n`;
      report += `- Duração: ${(d.duration / 1000).toFixed(2)}s\n`;

      if (d.error) {
        report += `- Erro: ${d.error}\n`;
      }
    });

    return report;
  }
}
