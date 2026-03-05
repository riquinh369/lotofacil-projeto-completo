import { z } from 'zod';

/**
 * Schema para controle de UI
 */
export const UIThemeSchema = z.object({
  id: z.string(),
  name: z.string(),
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    background: z.string(),
    foreground: z.string(),
    accent: z.string(),
    destructive: z.string(),
    muted: z.string(),
    mutedForeground: z.string(),
  }),
  fonts: z.object({
    sans: z.string(),
    mono: z.string(),
    serif: z.string(),
  }),
  spacing: z.object({
    xs: z.string(),
    sm: z.string(),
    md: z.string(),
    lg: z.string(),
    xl: z.string(),
  }),
  borderRadius: z.object({
    sm: z.string(),
    md: z.string(),
    lg: z.string(),
  }),
  shadows: z.object({
    sm: z.string(),
    md: z.string(),
    lg: z.string(),
  }),
});

export const UILayoutSchema = z.object({
  sidebarPosition: z.enum(['left', 'right', 'hidden']),
  sidebarWidth: z.string(),
  headerHeight: z.string(),
  footerVisible: z.boolean(),
  compactMode: z.boolean(),
  animationsEnabled: z.boolean(),
});

export const UIChangeSchema = z.object({
  id: z.string(),
  timestamp: z.date().or(z.string()),
  type: z.enum(['theme', 'layout', 'colors', 'fonts', 'spacing', 'custom']),
  changes: z.record(z.string(), z.any()),
  appliedBy: z.string(),
  reversible: z.boolean(),
});

export type UITheme = z.infer<typeof UIThemeSchema>;
export type UILayout = z.infer<typeof UILayoutSchema>;
export type UIChange = z.infer<typeof UIChangeSchema>;
