/**
 * Fixed brand & onboarding colours (not theme-dependent). Kept here so the welcome screen
 * and any future marketing surfaces can reuse them.
 */
export const brand = {
  /** Primary CTA / accent (the orange dot, links, Get started button). */
  deepOrange: '#F4511E',
  /** Green food accent used in the logo. */
  accentGreen: '#22C55E',
  /** Welcome background fade: top -> bottom. */
  lightTop: '#FFFFFF',
  lightBottom: '#FDF3EE',
  /** Dark scrim over the top of the hero so the white title stays readable. */
  heroTopScrim: 'rgba(0,0,0,0.55)',
  /** "Sign in with" divider. */
  dividerLine: '#D9D9D9',
  dividerText: '#333333',
  /** Footer helper text. */
  footerGrey: '#8A8A8A',
  /** Social buttons. */
  socialCircle: '#F7F1EE',
  social: {
    facebook: '#1877F2',
    twitter: '#1DA1F2',
  },
  /** CTA drop shadow colour (used at ~0.35 opacity). */
  ctaShadow: '#F4511E',
} as const;

/** Official Google "G" mark (multicolour), used on the social sign-in button. */
export const GOOGLE_LOGO_URL = 'https://developers.google.com/identity/images/g-logo.png';
