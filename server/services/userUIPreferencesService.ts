import { getDb } from '../db';
import { userUIPreferences, uiChangeHistory } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * Serviço para gerenciar preferências de UI do usuário
 */
export class UserUIPreferencesService {
  /**
   * Obter preferências do usuário
   */
  static async getUserPreferences(userId: number) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const prefs = await db
      .select()
      .from(userUIPreferences)
      .where(eq(userUIPreferences.userId, userId))
      .limit(1);

    if (prefs.length === 0) {
      return this.createDefaultPreferences(userId);
    }

    return prefs[0];
  }

  /**
   * Criar preferências padrão para novo usuário
   */
  static async createDefaultPreferences(userId: number) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const defaultPrefs = {
      userId,
      currentTheme: 'dark',
      sidebarPosition: 'left' as const,
      sidebarWidth: '250px',
      headerHeight: '60px',
      footerVisible: true,
      compactMode: false,
      animationsEnabled: true,
      fontSize: '16px',
      fontFamily: 'Inter',
      contrast: 'normal',
      colorBlindMode: 'none',
      appliedBy: 'user',
    };

    await db.insert(userUIPreferences).values(defaultPrefs);
    return defaultPrefs;
  }

  /**
   * Atualizar tema do usuário
   */
  static async updateTheme(userId: number, themeId: string, appliedBy: string = 'user') {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const oldPrefs = await this.getUserPreferences(userId);

    await db
      .update(userUIPreferences)
      .set({
        currentTheme: themeId,
        appliedBy,
        updatedAt: new Date(),
      })
      .where(eq(userUIPreferences.userId, userId));

    await this.recordChange(userId, 'theme', { theme: oldPrefs.currentTheme }, { theme: themeId }, appliedBy);

    return { status: 'updated', theme: themeId };
  }

  /**
   * Atualizar layout do usuário
   */
  static async updateLayout(
    userId: number,
    layout: {
      sidebarPosition?: 'left' | 'right' | 'hidden';
      sidebarWidth?: string;
      headerHeight?: string;
      footerVisible?: boolean;
      compactMode?: boolean;
      animationsEnabled?: boolean;
    },
    appliedBy: string = 'user'
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const oldPrefs = await this.getUserPreferences(userId);

    await db
      .update(userUIPreferences)
      .set({
        ...layout,
        appliedBy,
        updatedAt: new Date(),
      })
      .where(eq(userUIPreferences.userId, userId));

    await this.recordChange(userId, 'layout', oldPrefs as any, { ...oldPrefs, ...layout } as any, appliedBy);

    return { status: 'updated', layout };
  }

  /**
   * Atualizar fontes do usuário
   */
  static async updateFonts(
    userId: number,
    fonts: {
      fontSize?: string;
      fontFamily?: string;
    },
    appliedBy: string = 'user'
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const oldPrefs = await this.getUserPreferences(userId);

    await db
      .update(userUIPreferences)
      .set({
        ...fonts,
        appliedBy,
        updatedAt: new Date(),
      })
      .where(eq(userUIPreferences.userId, userId));

    await this.recordChange(userId, 'fonts', oldPrefs as any, { ...oldPrefs, ...fonts } as any, appliedBy);

    return { status: 'updated', fonts };
  }

  /**
   * Atualizar acessibilidade
   */
  static async updateAccessibility(
    userId: number,
    accessibility: {
      contrast?: 'normal' | 'high' | 'low';
      colorBlindMode?: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';
    },
    appliedBy: string = 'user'
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const oldPrefs = await this.getUserPreferences(userId);

    await db
      .update(userUIPreferences)
      .set({
        ...accessibility,
        appliedBy,
        updatedAt: new Date(),
      })
      .where(eq(userUIPreferences.userId, userId));

    await this.recordChange(
      userId,
      'accessibility',
      oldPrefs as any,
      { ...oldPrefs, ...accessibility } as any,
      appliedBy
    );

    return { status: 'updated', accessibility };
  }

  /**
   * Criar tema customizado
   */
  static async createCustomTheme(
    userId: number,
    themeName: string,
    themeData: Record<string, unknown>,
    appliedBy: string = 'user'
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const oldPrefs = await this.getUserPreferences(userId);

    await db
      .update(userUIPreferences)
      .set({
        currentTheme: 'custom',
        customThemeName: themeName,
        customThemeData: themeData,
        appliedBy,
        updatedAt: new Date(),
      })
      .where(eq(userUIPreferences.userId, userId));

    await this.recordChange(
      userId,
      'theme',
      { theme: oldPrefs.currentTheme },
      { theme: `custom:${themeName}` },
      appliedBy,
      `Tema customizado: ${themeName}`
    );

    return { status: 'created', theme: themeName, data: themeData };
  }

  /**
   * Adicionar tema sugerido pela IA
   */
  static async addAISuggestedTheme(
    userId: number,
    themeName: string,
    themeData: Record<string, unknown>,
    reason: string
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const prefs = await this.getUserPreferences(userId);
    const suggestedThemes = ((prefs as any).aiSuggestedThemes as any[]) || [];

    suggestedThemes.push({
      name: themeName,
      data: themeData,
      reason,
      suggestedAt: new Date().toISOString(),
    });

    await db
      .update(userUIPreferences)
      .set({
        aiSuggestedThemes: suggestedThemes,
        updatedAt: new Date(),
      })
      .where(eq(userUIPreferences.userId, userId));

    return { status: 'added', theme: themeName };
  }

  /**
   * Obter histórico de mudanças
   */
  static async getChangeHistory(userId: number, limit: number = 50) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const history = await db
      .select()
      .from(uiChangeHistory)
      .where(eq(uiChangeHistory.userId, userId))
      .limit(limit);

    return {
      total: history.length,
      limit,
      history: history.reverse(),
    };
  }

  /**
   * Registrar mudança de UI
   */
  private static async recordChange(
    userId: number,
    changeType: string,
    oldValue: Record<string, unknown>,
    newValue: Record<string, unknown>,
    appliedBy: string,
    reason?: string
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    await db.insert(uiChangeHistory).values({
      userId,
      changeType,
      oldValue,
      newValue,
      appliedBy,
      reason,
      reversible: true,
    });
  }

  /**
   * Reverter para preferências anteriores
   */
  static async revertToHistory(userId: number, historyId: number) {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const history = await db
      .select()
      .from(uiChangeHistory)
      .where(eq(uiChangeHistory.id, historyId))
      .limit(1);

    if (history.length === 0) {
      throw new Error('Histórico não encontrado');
    }

    const change = history[0];
    if (!change.reversible) {
      throw new Error('Esta mudança não pode ser revertida');
    }

    await db
      .update(userUIPreferences)
      .set({
        ...(change.oldValue as Record<string, unknown>),
        updatedAt: new Date(),
      })
      .where(eq(userUIPreferences.userId, userId));

    return { status: 'reverted', change };
  }

  /**
   * Obter temas sugeridos pela IA
   */
  static async getAISuggestedThemes(userId: number) {
    const prefs = await this.getUserPreferences(userId);
    const themes = (prefs as any).aiSuggestedThemes || [];
    return themes as any[];
  }

  /**
   * Aplicar tema sugerido pela IA
   */
  static async applyAISuggestedTheme(userId: number, themeName: string) {
    const prefs = await this.getUserPreferences(userId);
    const suggestedThemes = ((prefs as any).aiSuggestedThemes as any[]) || [];

    const theme = suggestedThemes.find((t: any) => t.name === themeName);
    if (!theme) {
      throw new Error('Tema sugerido não encontrado');
    }

    await this.createCustomTheme(userId, themeName, theme.data as Record<string, unknown>, 'user');

    return { status: 'applied', theme: themeName };
  }
}
