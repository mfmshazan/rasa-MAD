/**
 * Design tokens — the single source of truth for colours, spacing, typography and radii.
 * Everything in the UI pulls from here so the look stays consistent and the dark-mode
 * toggle only has to swap one palette object.
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  title: { fontSize: 17, fontWeight: '600' as const, lineHeight: 22 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 21 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  button: { fontSize: 16, fontWeight: '600' as const, lineHeight: 20 },
} as const;

/** Minimum accessible touch target (rubric requires >= 44pt / 48dp). */
export const HIT_SIZE = 48;

export type ColorScheme = 'light' | 'dark';

export interface Palette {
  background: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  primaryText: string;
  text: string;
  textMuted: string;
  border: string;
  danger: string;
  success: string;
  overlay: string;
}

const lightPalette: Palette = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F3F4F6',
  primary: '#E8590C',
  primaryText: '#FFFFFF',
  text: '#1A1A1A',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  danger: '#DC2626',
  success: '#16A34A',
  overlay: 'rgba(0,0,0,0.45)',
};

const darkPalette: Palette = {
  background: '#0F1115',
  surface: '#181B20',
  surfaceAlt: '#23272E',
  primary: '#FF7A33',
  primaryText: '#1A1A1A',
  text: '#F3F4F6',
  textMuted: '#9CA3AF',
  border: '#2E333B',
  danger: '#F87171',
  success: '#4ADE80',
  overlay: 'rgba(0,0,0,0.6)',
};

export const palettes: Record<ColorScheme, Palette> = {
  light: lightPalette,
  dark: darkPalette,
};

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
}

export const buildTheme = (scheme: ColorScheme): Theme => ({
  scheme,
  colors: palettes[scheme],
  spacing,
  radii,
  typography,
});
