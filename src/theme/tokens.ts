/**
 * Design tokens — the single source of truth for colours, spacing, typography, radii and
 * shadows, in light and dark variants. The whole UI pulls from here so the look stays
 * consistent and the theme toggle only swaps one palette object.
 */
import { fontFamily } from './fonts';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 36,
} as const;

export const fonts = fontFamily;

/** Typography presets (Outfit). fontFamily encodes the weight, so no fontWeight needed. */
export const typography = {
  display: { fontFamily: fonts.extrabold, fontSize: fontSizes.xxxl, lineHeight: 42 },
  heading: { fontFamily: fonts.bold, fontSize: fontSizes.xxl, lineHeight: 34 },
  h1: { fontFamily: fonts.bold, fontSize: fontSizes.xxl, lineHeight: 34 },
  h2: { fontFamily: fonts.semibold, fontSize: fontSizes.xl, lineHeight: 28 },
  title: { fontFamily: fonts.semibold, fontSize: fontSizes.lg, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: fontSizes.md, lineHeight: 22 },
  caption: { fontFamily: fonts.regular, fontSize: fontSizes.sm, lineHeight: 18 },
  button: { fontFamily: fonts.semibold, fontSize: fontSizes.md, lineHeight: 20 },
} as const;

/** Minimum accessible touch target (44pt / 48dp). */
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
  accent: string;
  danger: string;
  success: string;
  overlay: string;
}

const lightPalette: Palette = {
  background: '#FFFFFF',
  surface: '#F8F8F8',
  surfaceAlt: '#FBF1EE',
  primary: '#F4511E',
  primaryText: '#FFFFFF',
  text: '#1A1A1A',
  textMuted: '#8A8A8A',
  border: '#E5E5E5',
  accent: '#22C55E',
  danger: '#EF4444',
  success: '#22C55E',
  overlay: 'rgba(0,0,0,0.45)',
};

const darkPalette: Palette = {
  background: '#0F1115',
  surface: '#1A1D23',
  surfaceAlt: '#2A1E19',
  primary: '#FF6A3D',
  primaryText: '#FFFFFF',
  text: '#F5F5F5',
  textMuted: '#9CA3AF',
  border: '#2A2E35',
  accent: '#34D399',
  danger: '#F87171',
  success: '#34D399',
  overlay: 'rgba(0,0,0,0.6)',
};

export const palettes: Record<ColorScheme, Palette> = {
  light: lightPalette,
  dark: darkPalette,
};

export interface ShadowStyle {
  shadowColor: string;
  shadowOpacity: number;
  shadowRadius: number;
  shadowOffset: { width: number; height: number };
  elevation: number;
}

/** Soft shadows for light mode; dark mode relies on borders instead (no shadow). */
const makeShadows = (scheme: ColorScheme) => {
  if (scheme === 'dark') {
    const none: ShadowStyle = {
      shadowColor: 'transparent',
      shadowOpacity: 0,
      shadowRadius: 0,
      shadowOffset: { width: 0, height: 0 },
      elevation: 0,
    };
    return { soft: none, card: none };
  }
  return {
    soft: {
      shadowColor: '#000000',
      shadowOpacity: 0.08,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    } as ShadowStyle,
    card: {
      shadowColor: '#000000',
      shadowOpacity: 0.1,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    } as ShadowStyle,
  };
};

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
  spacing: typeof spacing;
  radii: typeof radii;
  fontSizes: typeof fontSizes;
  fonts: typeof fonts;
  typography: typeof typography;
  shadows: ReturnType<typeof makeShadows>;
}

export const buildTheme = (scheme: ColorScheme): Theme => ({
  scheme,
  colors: palettes[scheme],
  spacing,
  radii,
  fontSizes,
  fonts,
  typography,
  shadows: makeShadows(scheme),
});
