import { fontFamily } from './fonts';

/** Auth-specific radii that aren't in the global scale. */
export const authRadii = {
  input: 999,
  button: 999,
  sheet: 32,
  checkbox: 4,
  social: 999,
} as const;

/**
 * The auth screens (Welcome / Sign In / Sign Up) are ALWAYS light, regardless of the app's
 * theme mode or the system setting. These fixed light tokens guarantee that.
 */
const AUTH_COLORS = {
  orange: '#F4511E',
  accentGreen: '#22C55E',
  screenBg: '#FFFFFF',
  sheetBg: '#FFFFFF',
  inputBg: '#FFFFFF',
  label: '#1A1A1A',
  text: '#1A1A1A',
  placeholder: '#A0A0A0',
  inputBorder: '#E5E5E5',
  inputFocus: '#F4511E',
  eye: '#6B6B6B',
  checkboxBorder: '#D0D0D0',
  divider: '#E5E5E5',
  dividerText: '#1A1A1A',
  footerGrey: '#8A8A8A',
  link: '#F4511E',
  socialCircle: '#FBF1EE',
  facebook: '#1877F2',
  twitter: '#1DA1F2',
  white: '#FFFFFF',
  danger: '#EF4444',
  /** Disabled primary button: solid muted orange, not opacity. */
  disabledButton: '#F9B9A3',
  disabledButtonText: '#FFFFFF',
} as const;

/** Returns the fixed light auth tokens. Named like a hook for call-site consistency. */
export const useAuthTheme = () => ({
  isDark: false,
  fonts: fontFamily,
  radii: authRadii,
  colors: AUTH_COLORS,
});
