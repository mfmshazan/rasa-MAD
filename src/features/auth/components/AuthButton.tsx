import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { useAuthTheme } from '@/theme/authTheme';

interface AuthButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}

/** Full-width orange pill button with a disabled (0.5 opacity) state. */
export const AuthButton = ({ title, onPress, disabled = false, loading = false }: AuthButtonProps) => {
  const { colors, fonts, radii } = useAuthTheme();
  const isDisabled = disabled || loading;
  // Disabled uses a solid muted colour, not opacity. Loading keeps the active orange.
  const showDisabled = disabled && !loading;
  const backgroundColor = showDisabled ? colors.disabledButton : colors.orange;
  const textColor = showDisabled ? colors.disabledButtonText : colors.white;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderRadius: radii.button,
          opacity: pressed && !isDisabled ? 0.9 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <Text style={[styles.text, { color: textColor, fontFamily: fonts.medium }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: { height: 56, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 18 },
});
