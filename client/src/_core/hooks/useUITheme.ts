import { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';

/**
 * Hook para gerenciar tema da UI
 */
export function useUITheme() {
  const [cssVars, setCssVars] = useState<string>('');

  // Queries
  const themeQuery = trpc.aiUIControl.getCurrentTheme.useQuery();
  const layoutQuery = trpc.aiUIControl.getCurrentLayout.useQuery();

  // Mutations
  const applyThemeMutation = trpc.aiUIControl.applyTheme.useMutation();
  const customizeColorsMutation = trpc.aiUIControl.customizeColors.useMutation();
  const updateLayoutMutation = trpc.aiUIControl.updateLayout.useMutation();

  // Aplicar tema quando mudar
  useEffect(() => {
    if (themeQuery.data) {
      const theme = themeQuery.data;

      // Gerar CSS variables
      const root = document.documentElement;

      // Cores
      Object.entries(theme.colors).forEach(([key, value]) => {
        root.style.setProperty(`--color-${key}`, value);
      });

      // Fontes
      Object.entries(theme.fonts).forEach(([key, value]) => {
        root.style.setProperty(`--font-${key}`, value);
      });

      // Espaçamento
      Object.entries(theme.spacing).forEach(([key, value]) => {
        root.style.setProperty(`--spacing-${key}`, value);
      });

      // Border radius
      Object.entries(theme.borderRadius).forEach(([key, value]) => {
        root.style.setProperty(`--radius-${key}`, value);
      });

      // Shadows
      Object.entries(theme.shadows).forEach(([key, value]) => {
        root.style.setProperty(`--shadow-${key}`, value);
      });
    }
  }, [themeQuery.data]);

  // Aplicar layout quando mudar
  useEffect(() => {
    if (layoutQuery.data) {
      const layout = layoutQuery.data;
      const root = document.documentElement;

      root.style.setProperty('--sidebar-width', layout.sidebarWidth);
      root.style.setProperty('--header-height', layout.headerHeight);

      // Aplicar classe para modo compacto
      if (layout.compactMode) {
        document.documentElement.classList.add('compact-mode');
      } else {
        document.documentElement.classList.remove('compact-mode');
      }

      // Desabilitar animações se necessário
      if (!layout.animationsEnabled) {
        document.documentElement.classList.add('no-animations');
      } else {
        document.documentElement.classList.remove('no-animations');
      }
    }
  }, [layoutQuery.data]);

  return {
    theme: themeQuery.data,
    layout: layoutQuery.data,
    isLoading: themeQuery.isLoading || layoutQuery.isLoading,
    applyTheme: (themeId: string) => applyThemeMutation.mutateAsync({ themeId }),
    customizeColors: (colors: Record<string, string>) =>
      customizeColorsMutation.mutateAsync({ colors }),
    updateLayout: (layout: any) => updateLayoutMutation.mutateAsync(layout),
    refetch: () => {
      themeQuery.refetch();
      layoutQuery.refetch();
    },
  };
}
