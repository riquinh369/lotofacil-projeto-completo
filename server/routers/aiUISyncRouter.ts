import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { UISyncService } from '../services/uiSyncService';

/**
 * Router para sincronização de UI em tempo real
 */
export const aiUISyncRouter = router({
  /**
   * Obter fila de mudanças
   */
  getChangeQueue: publicProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return UISyncService.getChangeQueue(input.limit);
    }),

  /**
   * Limpar fila de mudanças
   */
  clearChangeQueue: publicProcedure.mutation(async () => {
    return UISyncService.clearChangeQueue();
  }),

  /**
   * Obter número de subscribers
   */
  getSubscriberCount: publicProcedure
    .input(z.object({ channel: z.string().optional() }))
    .query(async ({ input }) => {
      return {
        count: UISyncService.getSubscriberCount(input.channel),
        channel: input.channel,
      };
    }),

  /**
   * Obter canais ativos
   */
  getActiveChannels: publicProcedure.query(async () => {
    return {
      channels: UISyncService.getActiveChannels(),
      count: UISyncService.getActiveChannels().length,
    };
  }),

  /**
   * Obter status de sincronização
   */
  getStatus: publicProcedure.query(async () => {
    return UISyncService.getStatus();
  }),

  /**
   * Publicar mudança de tema
   */
  publishThemeChange: publicProcedure
    .input(z.object({ themeId: z.string(), appliedBy: z.string().optional() }))
    .mutation(async ({ input }) => {
      UISyncService.publishThemeChange(input.themeId, input.appliedBy);
      return { status: 'published', channel: 'theme:changed' };
    }),

  /**
   * Publicar mudança de cores
   */
  publishColorsChange: publicProcedure
    .input(
      z.object({
        colors: z.record(z.string(), z.string()),
        appliedBy: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      UISyncService.publishColorsChange(input.colors, input.appliedBy);
      return { status: 'published', channel: 'colors:changed' };
    }),

  /**
   * Publicar mudança de layout
   */
  publishLayoutChange: publicProcedure
    .input(z.object({ layout: z.any(), appliedBy: z.string().optional() }))
    .mutation(async ({ input }) => {
      UISyncService.publishLayoutChange(input.layout, input.appliedBy);
      return { status: 'published', channel: 'layout:changed' };
    }),

  /**
   * Publicar mudanças em lote
   */
  publishBatchChanges: publicProcedure
    .input(z.object({ changes: z.array(z.any()), appliedBy: z.string().optional() }))
    .mutation(async ({ input }) => {
      UISyncService.publishBatchChanges(input.changes, input.appliedBy);
      return { status: 'published', channel: 'batch:changed', count: input.changes.length };
    }),

  /**
   * Sincronizar estado completo
   */
  syncCompleteState: publicProcedure.mutation(async () => {
    return UISyncService.syncCompleteState();
  }),

  /**
   * Broadcast para todos
   */
  broadcastToAll: publicProcedure
    .input(z.object({ event: z.string(), data: z.any() }))
    .mutation(async ({ input }) => {
      UISyncService.broadcastToAll(input.event, input.data);
      return { status: 'broadcasted', event: input.event };
    }),
});
