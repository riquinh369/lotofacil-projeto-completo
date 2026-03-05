import React, { useEffect } from 'react';
import { useUITheme } from '@/_core/hooks/useUITheme';

/**
 * Componente para aplicar tema globalmente
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme, layout, isLoading } = useUITheme();

  useEffect(() => {
    if (!theme || !layout) return;

    const root = document.documentElement;

    // Aplicar cores
    if (theme.colors) {
      root.style.setProperty('--color-primary', theme.colors.primary);
      root.style.setProperty('--color-secondary', theme.colors.secondary);
      root.style.setProperty('--color-background', theme.colors.background);
      root.style.setProperty('--color-foreground', theme.colors.foreground);
      root.style.setProperty('--color-accent', theme.colors.accent);
      root.style.setProperty('--color-destructive', theme.colors.destructive);
      root.style.setProperty('--color-muted', theme.colors.muted);
      root.style.setProperty('--color-muted-foreground', theme.colors.mutedForeground);
    }

    // Aplicar fontes
    if (theme.fonts) {
      root.style.setProperty('--font-sans', theme.fonts.sans);
      root.style.setProperty('--font-mono', theme.fonts.mono);
      root.style.setProperty('--font-serif', theme.fonts.serif);
    }

    // Aplicar espaçamento
    if (theme.spacing) {
      root.style.setProperty('--spacing-xs', theme.spacing.xs);
      root.style.setProperty('--spacing-sm', theme.spacing.sm);
      root.style.setProperty('--spacing-md', theme.spacing.md);
      root.style.setProperty('--spacing-lg', theme.spacing.lg);
      root.style.setProperty('--spacing-xl', theme.spacing.xl);
    }

    // Aplicar border radius
    if (theme.borderRadius) {
      root.style.setProperty('--radius-sm', theme.borderRadius.sm);
      root.style.setProperty('--radius-md', theme.borderRadius.md);
      root.style.setProperty('--radius-lg', theme.borderRadius.lg);
    }

    // Aplicar shadows
    if (theme.shadows) {
      root.style.setProperty('--shadow-sm', theme.shadows.sm);
      root.style.setProperty('--shadow-md', theme.shadows.md);
      root.style.setProperty('--shadow-lg', theme.shadows.lg);
    }

    // Aplicar layout
    root.style.setProperty('--sidebar-width', layout.sidebarWidth);
    root.style.setProperty('--header-height', layout.headerHeight);

    // Modo compacto
    if (layout.compactMode) {
      document.documentElement.classList.add('compact-mode');
    } else {
      document.documentElement.classList.remove('compact-mode');
    }

    // Desabilitar animações
    if (!layout.animationsEnabled) {
      document.documentElement.classList.add('no-animations');
    } else {
      document.documentElement.classList.remove('no-animations');
    }
  }, [theme, layout]);

  if (isLoading) {
    return <>{children}</>;
  }

  return (
    <div className="theme-provider">
      <style>{`
        :root {
          --color-primary: #3b82f6;
          --color-secondary: #8b5cf6;
          --color-background: #0f172a;
          --color-foreground: #f1f5f9;
          --color-accent: #06b6d4;
          --color-destructive: #ef4444;
          --color-muted: #64748b;
          --color-muted-foreground: #cbd5e1;
          --font-sans: "Inter", sans-serif;
          --font-mono: "Fira Code", monospace;
          --font-serif: "Georgia", serif;
          --spacing-xs: 0.25rem;
          --spacing-sm: 0.5rem;
          --spacing-md: 1rem;
          --spacing-lg: 1.5rem;
          --spacing-xl: 2rem;
          --radius-sm: 0.25rem;
          --radius-md: 0.5rem;
          --radius-lg: 1rem;
          --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
          --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          --sidebar-width: 250px;
          --header-height: 60px;
        }

        body {
          font-family: var(--font-sans);
          background-color: var(--color-background);
          color: var(--color-foreground);
        }

        .compact-mode {
          --spacing-xs: 0.125rem;
          --spacing-sm: 0.25rem;
          --spacing-md: 0.5rem;
          --spacing-lg: 0.75rem;
          --spacing-xl: 1rem;
        }

        .no-animations * {
          animation: none !important;
          transition: none !important;
        }
      `}</style>
      {children}
    </div>
  );
}
