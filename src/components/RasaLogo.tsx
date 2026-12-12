import React from 'react';
import Svg, {
  Circle,
  G,
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';

import { brand } from '@/theme/brand';
import { fontFamily } from '@/theme/fonts';

type Variant = 'light' | 'dark';

interface RasaLogoProps {
  /** "light" = orange letters (white bg), "dark" = white letters (orange header). */
  variant?: Variant;
  /** Height in px; width scales to ~3x via the viewBox. */
  size?: number;
}

/**
 * The Rasa brand wordmark as scalable SVG: a heavy rounded "Rasa" with playful food accents
 * — steam rising over the word, a herb leaf off the "R", a plate underline, and the accent dot.
 * The two bowl/steam motifs carry the "food built into the brand" idea from the design brief.
 */
export const RasaLogo = ({ variant = 'light', size = 64 }: RasaLogoProps) => {
  const letter = variant === 'dark' ? '#FFFFFF' : brand.deepOrange;
  const accent = brand.accentGreen;
  const leafVein = variant === 'dark' ? brand.deepOrange : '#FFFFFF';
  const width = size * 3;

  return (
    <Svg width={width} height={size} viewBox="0 0 300 100">
      {/* Steam rising above the end of the word */}
      <G stroke={letter} strokeWidth={4} strokeLinecap="round" fill="none">
        <Path d="M196 32 q7 -9 0 -18" />
        <Path d="M209 28 q7 -9 0 -18" />
        <Path d="M222 32 q7 -9 0 -18" />
      </G>

      {/* Herb leaf off the top-right of the R */}
      <G transform="translate(110 22) rotate(30)">
        <Path d="M0 9 C0 -3 16 -3 20 5 C16 13 2 13 0 9 Z" fill={accent} />
        <Path d="M3 9 L17 5" stroke={leafVein} strokeWidth={1.4} strokeLinecap="round" />
      </G>

      {/* Wordmark */}
      <SvgText
        x={150}
        y={76}
        fontSize={66}
        fontFamily={fontFamily.extrabold}
        fill={letter}
        textAnchor="middle"
      >
        Rasa
      </SvgText>

      {/* Accent dot after the word */}
      <Circle cx={236} cy={72} r={7} fill={accent} />

      {/* Plate underline, centred, ~40% of the word width */}
      <Rect x={120} y={86} width={60} height={4} rx={2} fill={letter} />
    </Svg>
  );
};

/**
 * Square app-icon mark: a white bowl with steam and the green food dot on an orange tile.
 */
export const RasaAppIcon = ({ size = 64 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Rect x={0} y={0} width={100} height={100} rx={24} fill={brand.deepOrange} />
    {/* Steam */}
    <G stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none">
      <Path d="M40 40 q7 -9 0 -18" />
      <Path d="M50 36 q7 -9 0 -18" />
      <Path d="M60 40 q7 -9 0 -18" />
    </G>
    {/* Bowl (lower half-disk) */}
    <Path d="M26 52 a24 24 0 0 0 48 0 Z" fill="#FFFFFF" />
    {/* Food dot in the bowl */}
    <Circle cx={50} cy={58} r={6} fill={brand.accentGreen} />
  </Svg>
);
