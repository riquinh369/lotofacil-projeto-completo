import { exec, execSync } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export interface ShellExecutionResult {
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  duration: number;
  timestamp: number;
}

// Whitelist de comandos permitidos para a IA
const ALLOWED_COMMANDS = [
  'pnpm',
  'npm',
  'node',
  'git',
  'ls',
  'cat',
  'grep',
  'find',
  'pwd',
  'echo',
  'date',
  'uptime',
  'df',
  'du',
  'ps',
  'curl',
  'wget',
  'tail',
  'head',
  'wc',
  'sort',
  'uniq',
  'sed',
  'awk',
];

export class AIShellExecutorService {
  private static executionLog: ShellExecutionResult[] = [];
  private static readonly MAX_LOG_SIZE = 500;
  private static readonly EXECUTION_TIMEOUT = 60000; // 60 segundos
  private static readonly MAX_OUTPUT_SIZE = 100000; // 100KB

  /**
   * Executar comando shell com validação
   */
  static async executeCommand(command: string): Promise<ShellExecutionResult> {
    // Validar comando
    const isAllowed = this.validateCommand(command);
    if (!isAllowed) {
      throw new Error(
        `Command not allowed: ${command}. Allowed commands: ${ALLOWED_COMMANDS.join(', ')}`
      );
    }

    const startTime = Date.now();

    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout: this.EXECUTION_TIMEOUT,
        maxBuffer: this.MAX_OUTPUT_SIZE,
      });

      const duration = Date.now() - startTime;

      const result: ShellExecutionResult = {
        command,
        stdout: stdout.substring(0, this.MAX_OUTPUT_SIZE),
        stderr: stderr.substring(0, this.MAX_OUTPUT_SIZE),
        exitCode: 0,
        duration,
        timestamp: Date.now(),
      };

      this.logExecution(result);
      return result;
    } catch (error: any) {
      const duration = Date.now() - startTime;

      const result: ShellExecutionResult = {
        command,
        stdout: error.stdout?.substring(0, this.MAX_OUTPUT_SIZE) || '',
        stderr: error.stderr?.substring(0, this.MAX_OUTPUT_SIZE) || error.message,
        exitCode: error.code || 1,
        duration,
        timestamp: Date.now(),
      };

      this.logExecution(result);
      return result;
    }
  }

  /**
   * Executar múltiplos comandos sequencialmente
   */
  static async executeSequential(
    commands: string[]
  ): Promise<ShellExecutionResult[]> {
    const results: ShellExecutionResult[] = [];

    for (const command of commands) {
      const result = await this.executeCommand(command);
      results.push(result);

      // Se um comando falhar, parar execução
      if (result.exitCode !== 0) {
        break;
      }
    }

    return results;
  }

  /**
   * Executar múltiplos comandos em paralelo
   */
  static async executeParallel(
    commands: string[]
  ): Promise<ShellExecutionResult[]> {
    return Promise.all(commands.map((cmd) => this.executeCommand(cmd)));
  }

  /**
   * Validar se comando é permitido
   */
  private static validateCommand(command: string): boolean {
    // Extrair o primeiro comando
    const firstWord = command.trim().split(/\s+/)[0];

    // Verificar se está na whitelist
    const isAllowed = ALLOWED_COMMANDS.some((allowed) =>
      firstWord.endsWith(allowed) || firstWord === allowed
    );

    // Verificar se contém caracteres perigosos
    const dangerousPatterns = [';rm', '&&rm', '|rm', '`rm', '$(rm'];
    const hasDangerousPattern = dangerousPatterns.some((pattern) =>
      command.includes(pattern)
    );

    return isAllowed && !hasDangerousPattern;
  }

  /**
   * Obter histórico de execuções
   */
  static getExecutionLog(): ShellExecutionResult[] {
    return this.executionLog;
  }

  /**
   * Limpar histórico de execuções
   */
  static clearExecutionLog(): void {
    this.executionLog = [];
  }

  /**
   * Obter estatísticas de execução
   */
  static getStatistics() {
    const totalExecutions = this.executionLog.length;
    const successfulExecutions = this.executionLog.filter(
      (r) => r.exitCode === 0
    ).length;
    const failedExecutions = totalExecutions - successfulExecutions;
    const avgDuration =
      totalExecutions > 0
        ? this.executionLog.reduce((sum, r) => sum + r.duration, 0) /
          totalExecutions
        : 0;

    return {
      totalExecutions,
      successfulExecutions,
      failedExecutions,
      successRate:
        totalExecutions > 0
          ? (successfulExecutions / totalExecutions) * 100
          : 0,
      avgDuration,
    };
  }

  /**
   * Log de execução
   */
  private static logExecution(result: ShellExecutionResult): void {
    this.executionLog.push(result);

    // Manter apenas últimas 500 execuções
    if (this.executionLog.length > this.MAX_LOG_SIZE) {
      this.executionLog = this.executionLog.slice(-this.MAX_LOG_SIZE);
    }
  }

  /**
   * Executar comando npm
   */
  static async runNpm(args: string[]): Promise<ShellExecutionResult> {
    return this.executeCommand(`npm ${args.join(' ')}`);
  }

  /**
   * Executar comando pnpm
   */
  static async runPnpm(args: string[]): Promise<ShellExecutionResult> {
    return this.executeCommand(`pnpm ${args.join(' ')}`);
  }

  /**
   * Executar comando git
   */
  static async runGit(args: string[]): Promise<ShellExecutionResult> {
    return this.executeCommand(`git ${args.join(' ')}`);
  }

  /**
   * Executar comando node
   */
  static async runNode(args: string[]): Promise<ShellExecutionResult> {
    return this.executeCommand(`node ${args.join(' ')}`);
  }
}
