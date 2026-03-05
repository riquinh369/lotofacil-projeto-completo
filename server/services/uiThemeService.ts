import { UITheme, UILayout, UIChange } from '../types/uiTypes';

/**
 * Serviço para gerenciar temas e estilos da UI
 */
export class UIThemeService {
  private static currentTheme: UITheme | null = null;
  private static currentLayout: UILayout | null = null;
  private static changeHistory: UIChange[] = [];
  private static maxHistorySize = 100;

  // Temas predefinidos
  private static predefinedThemes: Record<string, UITheme> = {
    dark: {
      id: 'dark',
      name: 'Dark Theme',
      colors: {
        primary: '#3b82f6',
        secondary: '#8b5cf6',
        background: '#0f172a',
        foreground: '#f1f5f9',
        accent: '#06b6d4',
        destructive: '#ef4444',
        muted: '#64748b',
        mutedForeground: '#cbd5e1',
      },
      fonts: {
        sans: '"Inter", sans-serif',
        mono: '"Fira Code", monospace',
        serif: '"Georgia", serif',
      },
      spacing: {
        xs: '0.25rem',
        sm: '0.5rem',
        md: '1rem',
        lg: '1.5rem',
        xl: '2rem',
      },
      borderRadius: {
        sm: '0.25rem',
        md: '0.5rem',
        lg: '1rem',
      },
      shadows: {
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      },
    },
    light: {
      id: 'light',
      name: 'Light Theme',
      colors: {
        primary: '#2563eb',
        secondary: '#7c3aed',
        background: '#ffffff',
        foreground: '#1e293b',
        accent: '#0891b2',
        destructive: '#dc2626',
        muted: '#94a3b8',
        mutedForeground: '#475569',
      },
      fonts: {
        sans: '"Inter", sans-serif',
        mono: '"Fira Code", monospace',
        serif: '"Georgia", serif',
      },
      spacing: {
        xs: '0.25rem',
        sm: '0.5rem',
        md: '1rem',
        lg: '1.5rem',
        xl: '2rem',
      },
      borderRadius: {
        sm: '0.25rem',
        md: '0.5rem',
        lg: '1rem',
      },
      shadows: {
        sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        lg: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
      },
    },
  };

  private static defaultLayout: UILayout = {
    sidebarPosition: 'left',
    sidebarWidth: '250px',
    headerHeight: '60px',
    footerVisible: true,
    compactMode: false,
    animationsEnabled: true,
  };

  /**
   * Inicializar com tema padrão
   */
  static initialize() {
    this.currentTheme = this.predefinedThemes.dark;
    this.currentLayout = this.defaultLayout;
    console.log('[UI Theme] Inicializado com tema dark');
  }

  /**
   * Obter tema atual
   */
  static getCurrentTheme(): UITheme | null {
    return this.currentTheme;
  }

  /**
   * Obter layout atual
   */
  static getCurrentLayout(): UILayout | null {
    return this.currentLayout;
  }

  /**
   * Aplicar tema predefinido
   */
  static applyPredefinedTheme(themeId: string, appliedBy: string = 'system') {
    const theme = this.predefinedThemes[themeId];
    if (!theme) {
      throw new Error(`Tema '${themeId}' não encontrado`);
    }

    const oldTheme = this.currentTheme;
    this.currentTheme = theme;

    // Registrar mudança
    this.recordChange({
      id: `change-${Date.now()}`,
      timestamp: new Date(),
      type: 'theme',
      changes: { themeId, oldTheme },
      appliedBy,
      reversible: true,
    });

    return {
      status: 'applied',
      theme: theme.name,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Customizar cores do tema atual
   */
  static customizeColors(colors: Partial<UITheme['colors']>, appliedBy: string = 'system') {
    if (!this.currentTheme) {
      throw new Error('Nenhum tema carregado');
    }

    const oldColors = { ...this.currentTheme.colors };
    this.currentTheme.colors = { ...this.currentTheme.colors, ...colors };

    this.recordChange({
      id: `change-${Date.now()}`,
      timestamp: new Date(),
      type: 'colors',
      changes: { newColors: colors, oldColors },
      appliedBy,
      reversible: true,
    });

    return {
      status: 'updated',
      colors: this.currentTheme.colors,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Customizar fontes
   */
  static customizeFonts(fonts: Partial<UITheme['fonts']>, appliedBy: string = 'system') {
    if (!this.currentTheme) {
      throw new Error('Nenhum tema carregado');
    }

    const oldFonts = { ...this.currentTheme.fonts };
    this.currentTheme.fonts = { ...this.currentTheme.fonts, ...fonts };

    this.recordChange({
      id: `change-${Date.now()}`,
      timestamp: new Date(),
      type: 'fonts',
      changes: { newFonts: fonts, oldFonts },
      appliedBy,
      reversible: true,
    });

    return {
      status: 'updated',
      fonts: this.currentTheme.fonts,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Atualizar layout
   */
  static updateLayout(layout: Partial<UILayout>, appliedBy: string = 'system') {
    if (!this.currentLayout) {
      throw new Error('Nenhum layout carregado');
    }

    const oldLayout = { ...this.currentLayout };
    this.currentLayout = { ...this.currentLayout, ...layout };

    this.recordChange({
      id: `change-${Date.now()}`,
      timestamp: new Date(),
      type: 'layout',
      changes: { newLayout: layout, oldLayout },
      appliedBy,
      reversible: true,
    });

    return {
      status: 'updated',
      layout: this.currentLayout,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Obter temas disponíveis
   */
  static getAvailableThemes() {
    return Object.values(this.predefinedThemes).map((t) => ({
      id: t.id,
      name: t.name,
    }));
  }

  /**
   * Obter histórico de mudanças
   */
  static getChangeHistory(limit: number = 50) {
    return {
      total: this.changeHistory.length,
      limit,
      history: this.changeHistory.slice(-limit).reverse(),
    };
  }

  /**
   * Reverter última mudança
   */
  static revertLastChange() {
    if (this.changeHistory.length === 0) {
      throw new Error('Nenhuma mudança para reverter');
    }

    const lastChange = this.changeHistory.pop();
    if (!lastChange) {
      throw new Error('Erro ao recuperar última mudança');
    }

    // Reverter baseado no tipo de mudança
    if (lastChange.type === 'theme' && lastChange.changes.oldTheme) {
      this.currentTheme = lastChange.changes.oldTheme;
    } else if (lastChange.type === 'colors' && lastChange.changes.oldColors) {
      if (this.currentTheme) {
        this.currentTheme.colors = lastChange.changes.oldColors;
      }
    } else if (lastChange.type === 'layout' && lastChange.changes.oldLayout) {
      this.currentLayout = lastChange.changes.oldLayout;
    }

    return {
      status: 'reverted',
      change: lastChange,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Limpar histórico
   */
  static clearHistory() {
    const count = this.changeHistory.length;
    this.changeHistory = [];
    return {
      status: 'cleared',
      removedCount: count,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Registrar mudança no histórico
   */
  private static recordChange(change: UIChange) {
    this.changeHistory.push(change);

    // Manter apenas últimas mudanças
    if (this.changeHistory.length > this.maxHistorySize) {
      this.changeHistory = this.changeHistory.slice(-this.maxHistorySize);
    }
  }

  /**
   * Exportar tema atual como CSS
   */
  static exportThemeAsCSS(): string {
    if (!this.currentTheme) {
      throw new Error('Nenhum tema carregado');
    }

    const theme = this.currentTheme;
    const cssVars = Object.entries(theme.colors)
      .map(([key, value]) => `  --color-${key}: ${value};`)
      .join('\n');

    const fontVars = Object.entries(theme.fonts)
      .map(([key, value]) => `  --font-${key}: ${value};`)
      .join('\n');

    const spacingVars = Object.entries(theme.spacing)
      .map(([key, value]) => `  --spacing-${key}: ${value};`)
      .join('\n');

    return `:root {\n${cssVars}\n${fontVars}\n${spacingVars}\n}`;
  }

  /**
   * Obter estado completo da UI
   */
  static getCompleteState() {
    return {
      theme: this.currentTheme,
      layout: this.currentLayout,
      changeHistory: this.changeHistory.slice(-10),
      timestamp: new Date().toISOString(),
    };
  }
}

// Inicializar ao carregar
UIThemeService.initialize();
