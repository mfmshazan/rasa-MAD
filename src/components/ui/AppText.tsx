import React from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

type Variant = 'display' | 'heading' | 'title' | 'body' | 'caption';

interface AppTextProps extends TextProps {
  variant?: Variant;
  color?: string;
  muted?: boolean;
  center?: boolean;
  style?: StyleProp<TextStyle>;
}

/** Themed text with typographic variants — always uses the Outfit presets + theme colours. */
export const AppText = ({
  variant = 'body',
  color,
  muted = false,
  center = false,
  style,
  children,
  ...rest
}: AppTextProps) => {
  const { theme } = useTheme();
  const resolved = color ?? (muted ? theme.colors.textMuted : theme.colors.text);
  return (
    <Text
      style={[
        theme.typography[variant],
        { color: resolved },
        center && { textAlign: 'center' },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
};
