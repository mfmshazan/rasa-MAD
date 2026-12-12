import { Platform } from 'react-native';

const STYLE_ID = 'rasa-autofill-fix';

/**
 * Injects/updates a <style> tag that overrides Chrome's autofill yellow/blue
 * background with the app's own input colours. Safe to call from multiple
 * components — always writes to the same element identified by STYLE_ID.
 * No-ops on native platforms or in SSR environments.
 */
export function injectWebAutofillFix(bgColor: string, textColor: string): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;

  let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = STYLE_ID;
    document.head.appendChild(el);
  }

  el.textContent =
    'input:-webkit-autofill,\n' +
    'input:-webkit-autofill:hover,\n' +
    'input:-webkit-autofill:focus {\n' +
    `  -webkit-box-shadow: 0 0 0 1000px ${bgColor} inset !important;\n` +
    `  -webkit-text-fill-color: ${textColor} !important;\n` +
    '  transition: background-color 5000s ease-in-out 0s;\n' +
    '}';
}
