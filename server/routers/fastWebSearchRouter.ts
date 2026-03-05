import { z } from 'zod';
import { router, publicProcedure } from '../_core/trpc';
import { FastWebSearchService } from '../services/fastWebSearchService';

export const fastWebSearchRouter = router({
  /**
   * Busca rápida (<2s) com 2-3 fontes
   */
  fastSearch: publicProcedure
    .input(
      z.object({
        query: z.string().min(1, 'Query é obrigatória'),
      })
    )
    .query(async ({ input }) => {
      try {
        const result = await FastWebSearchService.fastSearch(input.query);
        return {
          success: true,
          data: result,
        };
      } catch (error) {
        console.error('[FastWebSearch] Erro:', error);
        return {
          success: false,
          error: 'Erro ao realizar busca rápida',
          data: null,
        };
      }
    }),

  /**
   * Busca profunda com todas as fontes
   */
  deepSearch: publicProcedure
    .input(
      z.object({
        query: z.string().min(1, 'Query é obrigatória'),
      })
    )
    .query(async ({ input }) => {
      try {
        const result = await FastWebSearchService.deepSearch(input.query);
        return {
          success: true,
          data: result,
        };
      } catch (error) {
        console.error('[FastWebSearch] Erro:', error);
        return {
          success: false,
          error: 'Erro ao realizar busca profunda',
          data: null,
        };
      }
    }),

  /**
   * Retorna estatísticas do serviço
   */
  getStats: publicProcedure.query(async () => {
    return {
      stats: FastWebSearchService.getStats(),
    };
  }),
});
