import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from '@expo-google-fonts/outfit';
import { Feather, FontAwesome } from '@expo/vector-icons';

/** Outfit font-family names, keyed by weight. Used in theme typography and components. */
export const fontFamily = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  extrabold: 'Outfit_800ExtraBold',
} as const;

/**
 * Map passed to expo-font's useFonts() in App.tsx. Includes the icon fonts (Feather,
 * FontAwesome) so they are guaranteed loaded before the splash hides — otherwise their
 * lazy auto-load can lose the race on a physical device and icons render blank
 * (e.g. the bottom tab bar, which mounts immediately after login).
 */
export const fontAssets = {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
  ...Feather.font,
  ...FontAwesome.font,
};
