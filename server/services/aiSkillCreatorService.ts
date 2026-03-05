import { AICommandService } from './aiCommandService';

export interface SkillMetadata {
  name: string;
  description: string;
  version: string;
  author: string;
  tags: string[];
  dependencies?: string[];
  requiredCapabilities?: string[];
}

export interface SkillFile {
  path: string;
  content: string;
  description?: string;
}

export interface SkillDefinition {
  metadata: SkillMetadata;
  files: SkillFile[];
  instructions?: string;
}

export interface SkillCreationResult {
  id: string;
  name: string;
  status: 'pending' | 'creating' | 'success' | 'failed';
  timestamp: number;
  duration: number;
  skillPath: string;
  files: string[];
  error?: string;
}

export class AISkillCreatorService {
  private static skillHistory: SkillCreationResult[] = [];
  private static readonly MAX_HISTORY = 100;
  private static readonly SKILLS_BASE_PATH = '/home/ubuntu/skills';

  /**
   * Criar nova skill
   */
  static async createSkill(definition: SkillDefinition): Promise<SkillCreationResult> {
    const skillId = `skill-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const skillPath = `${this.SKILLS_BASE_PATH}/${definition.metadata.name}`;

    const result: SkillCreationResult = {
      id: skillId,
      name: definition.metadata.name,
      status: 'pending',
      timestamp: Date.now(),
      duration: 0,
      skillPath,
      files: [],
    };

    try {
      result.status = 'creating';

      // Validar metadata
      const validation = this.validateMetadata(definition.metadata);
      if (!validation.valid) {
        throw new Error(`Metadata invalida: ${validation.errors.join(', ')}`);
      }

      // Criar SKILL.md
      const skillMdContent = this.generateSKILLMd(definition);
      const skillMdResult = await AICommandService.executeCommand('createFile', {
        filePath: `${skillPath}/SKILL.md`,
        content: skillMdContent
      });

      if (!skillMdResult.success) {
        throw new Error(`Falha ao criar SKILL.md: ${skillMdResult.output}`);
      }
      result.files.push(`${skillPath}/SKILL.md`);

      // Criar arquivos da skill
      for (const file of definition.files) {
        const filePath = `${skillPath}/${file.path}`;
        const fileResult = await AICommandService.executeCommand('createFile', {
          filePath,
          content: file.content
        });

        if (!fileResult.success) {
          throw new Error(`Falha ao criar arquivo ${filePath}: ${fileResult.output}`);
        }
        result.files.push(filePath);
      }

      // Criar metadata.json
      const metadataContent = JSON.stringify(definition.metadata, null, 2);
      const metadataResult = await AICommandService.executeCommand('createFile', {
        filePath: `${skillPath}/metadata.json`,
        content: metadataContent
      });

      if (!metadataResult.success) {
        throw new Error(`Falha ao criar metadata.json: ${metadataResult.output}`);
      }
      result.files.push(`${skillPath}/metadata.json`);

      result.status = 'success';
    } catch (error) {
      result.status = 'failed';
      result.error = (error as Error).message;
    } finally {
      result.duration = Date.now() - result.timestamp;
      this.addToHistory(result);
    }

    return result;
  }

  /**
   * Deletar skill
   */
  static async deleteSkill(skillName: string): Promise<SkillCreationResult> {
    const skillPath = `${this.SKILLS_BASE_PATH}/${skillName}`;

    const result: SkillCreationResult = {
      id: `delete-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      name: skillName,
      status: 'pending',
      timestamp: Date.now(),
      duration: 0,
      skillPath,
      files: [],
    };

    try {
      result.status = 'creating';

      const listResult = await AICommandService.executeCommand('listFiles', {
        dirPath: skillPath
      });

      if (listResult.success) {
        const files = listResult.output.split('\n').filter((f: string) => f.trim());
        for (const file of files) {
          const deleteResult = await AICommandService.executeCommand('deleteFile', {
            filePath: file
          });
          if (!deleteResult.success) {
            console.warn(`Falha ao deletar ${file}: ${deleteResult.output}`);
          }
        }
      }

      result.status = 'success';
    } catch (error) {
      result.status = 'failed';
      result.error = (error as Error).message;
    } finally {
      result.duration = Date.now() - result.timestamp;
      this.addToHistory(result);
    }

    return result;
  }

  /**
   * Listar skills disponíveis
   */
  static async listSkills(): Promise<SkillMetadata[]> {
    try {
      const result = await AICommandService.executeCommand('listFiles', {
        dirPath: this.SKILLS_BASE_PATH
      });

      const skills: SkillMetadata[] = [];

      if (result.success && result.output.trim()) {
        const dirs = result.output.trim().split('\n');

        for (const dir of dirs) {
          try {
            const metadataPath = `${dir}/metadata.json`;
            const contentResult = await AICommandService.executeCommand('readFile', {
              filePath: metadataPath
            });
            
            if (contentResult.success && typeof contentResult.output === 'string') {
              const metadata = JSON.parse(contentResult.output);
              skills.push(metadata);
            }
          } catch {
            // Ignorar skills com metadata invalida
          }
        }
      }

      return skills;
    } catch {
      return [];
    }
  }

  /**
   * Obter skill por nome
   */
  static async getSkill(skillName: string): Promise<SkillDefinition | null> {
    const skillPath = `${this.SKILLS_BASE_PATH}/${skillName}`;

    try {
      const metadataResult = await AICommandService.executeCommand('readFile', {
        filePath: `${skillPath}/metadata.json`
      });
      
      if (!metadataResult.success) {
        return null;
      }
      
      const metadata = JSON.parse(metadataResult.output);

      const skillMdResult = await AICommandService.executeCommand('readFile', {
        filePath: `${skillPath}/SKILL.md`
      });

      const instructions = skillMdResult.success ? skillMdResult.output : '';

      return {
        metadata,
        files: [],
        instructions,
      };
    } catch {
      return null;
    }
  }

  /**
   * Validar metadata da skill
   */
  private static validateMetadata(metadata: SkillMetadata): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!metadata.name || metadata.name.trim() === '') {
      errors.push('Name e obrigatorio');
    }

    if (!metadata.description || metadata.description.trim() === '') {
      errors.push('Description e obrigatorio');
    }

    if (!metadata.version || metadata.version.trim() === '') {
      errors.push('Version e obrigatorio');
    }

    if (!metadata.author || metadata.author.trim() === '') {
      errors.push('Author e obrigatorio');
    }

    if (!Array.isArray(metadata.tags) || metadata.tags.length === 0) {
      errors.push('Tags e obrigatorio e deve ter pelo menos um item');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Gerar conteudo do SKILL.md
   */
  private static generateSKILLMd(
    definition: Partial<SkillDefinition>,
    existing?: string
  ): string {
    const { metadata, instructions } = definition;

    if (!metadata) {
      return 'Metadata nao fornecida.';
    }

    let content = `# ${metadata.name}\n\n`;
    content += `${metadata.description}\n\n`;

    content += `## Informacoes\n\n`;
    content += `- **Versao:** ${metadata.version}\n`;
    content += `- **Autor:** ${metadata.author}\n`;
    content += `- **Tags:** ${metadata.tags.join(', ')}\n`;

    if (metadata.dependencies && metadata.dependencies.length > 0) {
      content += `- **Dependencias:** ${metadata.dependencies.join(', ')}\n`;
    }

    if (metadata.requiredCapabilities && metadata.requiredCapabilities.length > 0) {
      content += `- **Capacidades Requeridas:** ${metadata.requiredCapabilities.join(', ')}\n`;
    }

    content += `\n## Instrucoes\n\n`;
    content += instructions || 'Instrucoes nao fornecidas.';

    return content;
  }

  /**
   * Obter historico de criações
   */
  static getCreationHistory(limit: number = 20): SkillCreationResult[] {
    return this.skillHistory.slice(-limit).reverse();
  }

  /**
   * Obter estatísticas
   */
  static getStatistics() {
    const total = this.skillHistory.length;
    const successful = this.skillHistory.filter((s) => s.status === 'success').length;
    const failed = this.skillHistory.filter((s) => s.status === 'failed').length;

    const avgDuration =
      this.skillHistory.length > 0
        ? this.skillHistory.reduce((sum, s) => sum + s.duration, 0) /
          this.skillHistory.length
        : 0;

    return {
      total,
      successful,
      failed,
      avgDuration,
    };
  }

  /**
   * Adicionar ao historico
   */
  private static addToHistory(result: SkillCreationResult): void {
    this.skillHistory.push(result);

    if (this.skillHistory.length > this.MAX_HISTORY) {
      this.skillHistory = this.skillHistory.slice(-this.MAX_HISTORY);
    }
  }
}
