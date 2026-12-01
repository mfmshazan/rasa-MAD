import React, { forwardRef } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { HIT_SIZE } from '@/theme/tokens';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const Input = forwardRef<React.ComponentRef<typeof TextInput>, InputProps>(
  ({ label, error, style, ...rest }, ref) => {
    const { theme } = useTheme();
    return (
      <View style={styles.wrapper}>
        {label ? (
          <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
            {label}
          </Text>
        ) : null}
        <TextInput
          ref={ref}
          placeholderTextColor={theme.colors.textMuted}
          style={[
            styles.input,
            theme.typography.body,
            {
              color: theme.colors.text,
              backgroundColor: theme.colors.surfaceAlt,
              borderColor: error ? theme.colors.danger : theme.colors.border,
              borderRadius: theme.radii.md,
            },
            style,
          ]}
          {...rest}
        />
        {error ? (
          <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>
            {error}
          </Text>
        ) : null}
      </View>
    );
  },
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  input: {
    minHeight: HIT_SIZE,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
});
