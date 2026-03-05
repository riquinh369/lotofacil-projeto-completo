import * as fs from 'fs';
import * as path from 'path';
import { invokeLLM } from '../_core/llm';

/**
 * Tipos de comandos que IA pode executar
 */
export type AICommand =
  | 'createFile'
  | 'modifyFile'
  | 'deleteFile'
  | 'readFile'
  | 'listFiles'
  | 'runTests'
  | 'analyzeCode'
  | 'generateComponent'
  | 'createService'
  | 'createRouter';

export interface CommandResult {
  success: boolean;
  command: AICommand;
  output: string;
  timestamp: string;
  executedBy: string;
}

/**
 * Serviço de comandos para IA executar modificações no aplicativo
 */
export class AICommandService {
  private static readonly PROJECT_ROOT = '/home/ubuntu/lotofacil-guia-app';
  private static readonly ALLOWED_DIRS = [
    'server/services',
    'server/routers',
    'client/src/components',
    'client/src/pages',
    'shared',
  ];

  /**
   * Validar se caminho é seguro
   */
  private static isPathSafe(filePath: string): boolean {
    const fullPath = path.resolve(this.PROJECT_ROOT, filePath);
    const projectPath = path.resolve(this.PROJECT_ROOT);

    // Verificar se está dentro do projeto
    if (!fullPath.startsWith(projectPath)) {
      return false;
    }

    // Verificar se está em diretório permitido
    return this.ALLOWED_DIRS.some((dir) => fullPath.includes(path.join(projectPath, dir)));
  }

  /**
   * Criar novo arquivo
   */
  static async createFile(filePath: string, content: string): Promise<CommandResult> {
    try {
      if (!this.isPathSafe(filePath)) {
        throw new Error('Caminho não permitido para segurança');
      }

      const fullPath = path.join(this.PROJECT_ROOT, filePath);
      const dir = path.dirname(fullPath);

      // Criar diretório se não existir
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Verificar se arquivo já existe
      if (fs.existsSync(fullPath)) {
        throw new Error(`Arquivo já existe: ${filePath}`);
      }

      fs.writeFileSync(fullPath, content, 'utf-8');

      return {
        success: true,
        command: 'createFile',
        output: `Arquivo criado com sucesso: ${filePath}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    } catch (error) {
      return {
        success: false,
        command: 'createFile',
        output: `Erro ao criar arquivo: ${error instanceof Error ? error.message : String(error)}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    }
  }

  /**
   * Modificar arquivo existente
   */
  static async modifyFile(
    filePath: string,
    modifications: Array<{ find: string; replace: string }>
  ): Promise<CommandResult> {
    try {
      if (!this.isPathSafe(filePath)) {
        throw new Error('Caminho não permitido para segurança');
      }

      const fullPath = path.join(this.PROJECT_ROOT, filePath);

      if (!fs.existsSync(fullPath)) {
        throw new Error(`Arquivo não encontrado: ${filePath}`);
      }

      let content = fs.readFileSync(fullPath, 'utf-8');

      // Aplicar modificações
      for (const mod of modifications) {
        if (!content.includes(mod.find)) {
          throw new Error(`Texto não encontrado no arquivo: "${mod.find.substring(0, 50)}..."`);
        }
        content = content.replace(mod.find, mod.replace);
      }

      fs.writeFileSync(fullPath, content, 'utf-8');

      return {
        success: true,
        command: 'modifyFile',
        output: `Arquivo modificado com sucesso: ${filePath} (${modifications.length} mudanças)`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    } catch (error) {
      return {
        success: false,
        command: 'modifyFile',
        output: `Erro ao modificar arquivo: ${error instanceof Error ? error.message : String(error)}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    }
  }

  /**
   * Deletar arquivo
   */
  static async deleteFile(filePath: string): Promise<CommandResult> {
    try {
      if (!this.isPathSafe(filePath)) {
        throw new Error('Caminho não permitido para segurança');
      }

      const fullPath = path.join(this.PROJECT_ROOT, filePath);

      if (!fs.existsSync(fullPath)) {
        throw new Error(`Arquivo não encontrado: ${filePath}`);
      }

      fs.unlinkSync(fullPath);

      return {
        success: true,
        command: 'deleteFile',
        output: `Arquivo deletado com sucesso: ${filePath}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    } catch (error) {
      return {
        success: false,
        command: 'deleteFile',
        output: `Erro ao deletar arquivo: ${error instanceof Error ? error.message : String(error)}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    }
  }

  /**
   * Ler arquivo
   */
  static async readFile(filePath: string): Promise<CommandResult> {
    try {
      if (!this.isPathSafe(filePath)) {
        throw new Error('Caminho não permitido para segurança');
      }

      const fullPath = path.join(this.PROJECT_ROOT, filePath);

      if (!fs.existsSync(fullPath)) {
        throw new Error(`Arquivo não encontrado: ${filePath}`);
      }

      const content = fs.readFileSync(fullPath, 'utf-8');

      return {
        success: true,
        command: 'readFile',
        output: content,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    } catch (error) {
      return {
        success: false,
        command: 'readFile',
        output: `Erro ao ler arquivo: ${error instanceof Error ? error.message : String(error)}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    }
  }

  /**
   * Listar arquivos em diretório
   */
  static async listFiles(dirPath: string): Promise<CommandResult> {
    try {
      if (!this.isPathSafe(dirPath)) {
        throw new Error('Caminho não permitido para segurança');
      }

      const fullPath = path.join(this.PROJECT_ROOT, dirPath);

      if (!fs.existsSync(fullPath)) {
        throw new Error(`Diretório não encontrado: ${dirPath}`);
      }

      const files = fs.readdirSync(fullPath);

      return {
        success: true,
        command: 'listFiles',
        output: files.join('\n'),
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    } catch (error) {
      return {
        success: false,
        command: 'listFiles',
        output: `Erro ao listar arquivos: ${error instanceof Error ? error.message : String(error)}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    }
  }

  /**
   * Gerar componente React
   */
  static async generateComponent(componentName: string, description: string): Promise<CommandResult> {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em React. Gere um componente React funcional usando TypeScript, Tailwind CSS e shadcn/ui.
O componente deve:
- Ser bem estruturado e reutilizável
- Incluir tipos TypeScript apropriados
- Usar Tailwind CSS para styling
- Seguir as melhores práticas de React
- Incluir comentários explicativos`,
          },
          {
            role: 'user',
            content: `Gere um componente chamado "${componentName}" com a seguinte descrição: ${description}`,
          },
        ],
      });

      const code =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      const filePath = `client/src/components/${componentName}.tsx`;
      const result = await this.createFile(filePath, code);

      return result;
    } catch (error) {
      return {
        success: false,
        command: 'generateComponent',
        output: `Erro ao gerar componente: ${error instanceof Error ? error.message : String(error)}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    }
  }

  /**
   * Criar novo serviço
   */
  static async createService(serviceName: string, description: string): Promise<CommandResult> {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em TypeScript. Gere um serviço TypeScript bem estruturado.
O serviço deve:
- Ser uma classe com métodos estáticos
- Incluir tipos TypeScript apropriados
- Ter tratamento de erros robusto
- Incluir comentários explicativos
- Seguir as melhores práticas`,
          },
          {
            role: 'user',
            content: `Crie um serviço chamado "${serviceName}" com a seguinte descrição: ${description}`,
          },
        ],
      });

      const code =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      const filePath = `server/services/${serviceName}.ts`;
      const result = await this.createFile(filePath, code);

      return result;
    } catch (error) {
      return {
        success: false,
        command: 'createService',
        output: `Erro ao criar serviço: ${error instanceof Error ? error.message : String(error)}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    }
  }

  /**
   * Criar novo router tRPC
   */
  static async createRouter(routerName: string, description: string): Promise<CommandResult> {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em tRPC. Gere um router tRPC bem estruturado.
O router deve:
- Usar publicProcedure ou protectedProcedure apropriadamente
- Incluir validação com Zod
- Ter tratamento de erros robusto
- Incluir comentários explicativos
- Seguir as melhores práticas de tRPC`,
          },
          {
            role: 'user',
            content: `Crie um router tRPC chamado "${routerName}" com a seguinte descrição: ${description}`,
          },
        ],
      });

      const code =
        typeof response.choices[0].message.content === 'string'
          ? response.choices[0].message.content
          : '';

      const filePath = `server/routers/${routerName}.ts`;
      const result = await this.createFile(filePath, code);

      return result;
    } catch (error) {
      return {
        success: false,
        command: 'createRouter',
        output: `Erro ao criar router: ${error instanceof Error ? error.message : String(error)}`,
        timestamp: new Date().toISOString(),
        executedBy: 'AI_BRAIN',
      };
    }
  }

  /**
   * Executar comando genérico
   */
  static async executeCommand(command: AICommand, params: any): Promise<CommandResult> {
    switch (command) {
      case 'createFile':
        return this.createFile(params.filePath, params.content);
      case 'modifyFile':
        return this.modifyFile(params.filePath, params.modifications);
      case 'deleteFile':
        return this.deleteFile(params.filePath);
      case 'readFile':
        return this.readFile(params.filePath);
      case 'listFiles':
        return this.listFiles(params.dirPath);
      case 'generateComponent':
        return this.generateComponent(params.componentName, params.description);
      case 'createService':
        return this.createService(params.serviceName, params.description);
      case 'createRouter':
        return this.createRouter(params.routerName, params.description);
      default:
        return {
          success: false,
          command,
          output: `Comando não reconhecido: ${command}`,
          timestamp: new Date().toISOString(),
          executedBy: 'AI_BRAIN',
        };
    }
  }
}
