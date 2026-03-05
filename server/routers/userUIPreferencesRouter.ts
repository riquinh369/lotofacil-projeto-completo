import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { UserUIPreferencesService } from '../services/userUIPreferencesService';

/**
 * Router para gerenciar preferências de UI do usuário
 */
export const userUIPreferencesRouter = router({
  /**
   * Obter preferências do usuário
   */
  getPreferences: protectedProcedure.query(async ({ ctx }) => {
    return UserUIPreferencesService.getUserPreferences(ctx.user.id);
  }),

  /**
   * Atualizar tema
   */
  updateTheme: protectedProcedure
    .input(z.object({ themeId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return UserUIPreferencesService.updateTheme(ctx.user.id, input.themeId, 'user');
    }),

  /**
   * Atualizar layout
   */
  updateLayout: protectedProcedure
    .input(
      z.object({
        sidebarPosition: z.enum(['left', 'right', 'hidden']).optional(),
        sidebarWidth: z.string().optional(),
        headerHeight: z.string().optional(),
        footerVisible: z.boolean().optional(),
        compactMode: z.boolean().optional(),
        animationsEnabled: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return UserUIPreferencesService.updateLayout(ctx.user.id, input, 'user');
    }),

  /**
   * Atualizar fontes
   */
  updateFonts: protectedProcedure
    .input(
      z.object({
        fontSize: z.string().optional(),
        fontFamily: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return UserUIPreferencesService.updateFonts(ctx.user.id, input, 'user');
    }),

  /**
   * Atualizar acessibilidade
   */
  updateAccessibility: protectedProcedure
    .input(
      z.object({
        contrast: z.enum(['normal', 'high', 'low']).optional(),
        colorBlindMode: z.enum(['none', 'deuteranopia', 'protanopia', 'tritanopia']).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return UserUIPreferencesService.updateAccessibility(ctx.user.id, input, 'user');
    }),

  /**
   * Criar tema customizado
   */
  createCustomTheme: protectedProcedure
    .input(
      z.object({
        themeName: z.string(),
        themeData: z.record(z.string(), z.any()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return UserUIPreferencesService.createCustomTheme(
        ctx.user.id,
        input.themeName,
        input.themeData,
        'user'
      );
    }),

  /**
   * Obter histórico de mudanças
   */
  getChangeHistory: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      return UserUIPreferencesService.getChangeHistory(ctx.user.id, input.limit);
    }),

  /**
   * Reverter para histórico anterior
   */
  revertToHistory: protectedProcedure
    .input(z.object({ historyId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return UserUIPreferencesService.revertToHistory(ctx.user.id, input.historyId);
    }),

  /**
   * Obter temas sugeridos pela IA
   */
  getAISuggestedThemes: protectedProcedure.query(async ({ ctx }) => {
    return UserUIPreferencesService.getAISuggestedThemes(ctx.user.id);
  }),

  /**
   * Aplicar tema sugerido pela IA
   */
  applyAISuggestedTheme: protectedProcedure
    .input(z.object({ themeName: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return UserUIPreferencesService.applyAISuggestedTheme(ctx.user.id, input.themeName);
    }),
});
