import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { useTheme } from '@/theme/ThemeContext';
import { HIT_SIZE } from '@/theme/tokens';

interface IconButtonProps {
  icon: React.ComponentProps<typeof Feather>['name'];
  onPress: () => void;
  variant?: 'surface' | 'primary';
  size?: number;
  color?: string;
  accessibilityLabel: string;
}

/** Circular icon button. */
export const IconButton = ({
  icon,
  onPress,
  variant = 'surface',
  size = HIT_SIZE,
  color,
  accessibilityLabel,
}: IconButtonProps) => {
  const { theme } = useTheme();
  const backgroundColor =
    variant === 'primary' ? theme.colors.primary : theme.colors.surfaceAlt;
  const iconColor =
    color ?? (variant === 'primary' ? theme.colors.primaryText : theme.colors.text);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, borderRadius: size / 2, backgroundColor, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <Feather name={icon} size={size * 0.42} color={iconColor} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center' },
});
