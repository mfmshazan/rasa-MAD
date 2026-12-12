import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Surface card (radius lg) with a soft shadow in light mode / border in dark mode. */
export const Card = ({ children, onPress, style }: CardProps) => {
  const { theme } = useTheme();
  const cardStyle: StyleProp<ViewStyle> = [
    styles.card,
    {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.radii.lg,
      borderWidth: theme.scheme === 'dark' ? StyleSheet.hairlineWidth : 0,
    },
    theme.shadows.card,
    style,
  ];

  if (!onPress) {
    return <View style={cardStyle}>{children}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [cardStyle, { opacity: pressed ? 0.9 : 1 }]}
    >
      {children}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
});
