import React, { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { HIT_SIZE } from '@/theme/tokens';
import { Icon } from './Icon';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const Input = forwardRef<React.ComponentRef<typeof TextInput>, InputProps>(
  ({ label, error, style, secureTextEntry, ...rest }, ref) => {
    const { theme } = useTheme();
    const isSecure = Boolean(secureTextEntry);
    const [hidden, setHidden] = useState(true);

    return (
      <View style={styles.wrapper}>
        {label ? (
          <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
            {label}
          </Text>
        ) : null}
        <View
          style={[
            styles.row,
            {
              backgroundColor: theme.colors.surfaceAlt,
              borderColor: error ? theme.colors.danger : theme.colors.border,
              borderRadius: theme.radii.md,
            },
          ]}
        >
          <TextInput
            ref={ref}
            placeholderTextColor={theme.colors.textMuted}
            secureTextEntry={isSecure && hidden}
            style={[styles.input, theme.typography.body, { color: theme.colors.text }, style]}
            {...rest}
          />
          {isSecure ? (
            <Pressable
              onPress={() => setHidden((h) => !h)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
              style={styles.toggle}
            >
              <Icon name={hidden ? 'eye-off' : 'eye'} size={20} color={theme.colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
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
  row: {
    minHeight: HIT_SIZE,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
  },
  toggle: {
    paddingLeft: 10,
  },
});
