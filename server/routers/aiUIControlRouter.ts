import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { UIThemeService } from '../services/uiThemeService';

/**
 * Router para controle de UI pela IA
 */
export const aiUIControlRouter = router({
  /**
   * Aplicar tema predefinido
   */
  applyTheme: publicProcedure
    .input(z.object({ themeId: z.string(), appliedBy: z.string().optional() }))
    .mutation(async ({ input }) => {
      return UIThemeService.applyPredefinedTheme(input.themeId, input.appliedBy);
    }),

  /**
   * Customizar cores
   */
  customizeColors: publicProcedure
    .input(
      z.object({
        colors: z.record(z.string(), z.string()),
        appliedBy: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return UIThemeService.customizeColors(input.colors as any, input.appliedBy);
    }),

  /**
   * Customizar fontes
   */
  customizeFonts: publicProcedure
    .input(
      z.object({
        fonts: z.record(z.string(), z.string()),
        appliedBy: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return UIThemeService.customizeFonts(input.fonts as any, input.appliedBy);
    }),

  /**
   * Atualizar layout
   */
  updateLayout: publicProcedure
    .input(
      z.object({
        sidebarPosition: z.enum(['left', 'right', 'hidden']).optional(),
        sidebarWidth: z.string().optional(),
        headerHeight: z.string().optional(),
        footerVisible: z.boolean().optional(),
        compactMode: z.boolean().optional(),
        animationsEnabled: z.boolean().optional(),
        appliedBy: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { appliedBy, ...layout } = input;
      return UIThemeService.updateLayout(layout, appliedBy);
    }),

  /**
   * Obter tema atual
   */
  getCurrentTheme: publicProcedure.query(async () => {
    return UIThemeService.getCurrentTheme();
  }),

  /**
   * Obter layout atual
   */
  getCurrentLayout: publicProcedure.query(async () => {
    return UIThemeService.getCurrentLayout();
  }),

  /**
   * Obter temas disponíveis
   */
  getAvailableThemes: publicProcedure.query(async () => {
    return UIThemeService.getAvailableThemes();
  }),

  /**
   * Obter histórico de mudanças
   */
  getChangeHistory: publicProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return UIThemeService.getChangeHistory(input.limit);
    }),

  /**
   * Reverter última mudança
   */
  revertLastChange: publicProcedure.mutation(async () => {
    return UIThemeService.revertLastChange();
  }),

  /**
   * Limpar histórico
   */
  clearHistory: publicProcedure.mutation(async () => {
    return UIThemeService.clearHistory();
  }),

  /**
   * Exportar tema como CSS
   */
  exportThemeAsCSS: publicProcedure.query(async () => {
    return {
      css: UIThemeService.exportThemeAsCSS(),
      timestamp: new Date().toISOString(),
    };
  }),

  /**
   * Obter estado completo da UI
   */
  getCompleteState: publicProcedure.query(async () => {
    return UIThemeService.getCompleteState();
  }),

  /**
   * Aplicar múltiplas mudanças
   */
  applyMultipleChanges: publicProcedure
    .input(
      z.object({
        theme: z.string().optional(),
        colors: z.record(z.string(), z.string()).optional(),
        fonts: z.record(z.string(), z.string()).optional(),
        layout: z.object({}).optional(),
        appliedBy: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const results: any[] = [];

      try {
        if (input.theme) {
          results.push({
            type: 'theme',
            result: UIThemeService.applyPredefinedTheme(input.theme, input.appliedBy),
          });
        }

        if (input.colors) {
          results.push({
            type: 'colors',
            result: UIThemeService.customizeColors(input.colors as any, input.appliedBy),
          });
        }

        if (input.fonts) {
          results.push({
            type: 'fonts',
            result: UIThemeService.customizeFonts(input.fonts as any, input.appliedBy),
          });
        }

        if (input.layout) {
          results.push({
            type: 'layout',
            result: UIThemeService.updateLayout(input.layout as any, input.appliedBy),
          });
        }

        return {
          status: 'completed',
          changes: results,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        throw error;
      }
    }),
});
