import React, { forwardRef, useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { useTheme } from '@/theme/ThemeContext';
import { HIT_SIZE } from '@/theme/tokens';
import { injectWebAutofillFix } from '@/utils/webInputFix';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

/** Pill text input with focus-highlight border and an auto password show/hide toggle. */
export const Input = forwardRef<React.ComponentRef<typeof TextInput>, InputProps>(
  ({ label, error, secureTextEntry, onFocus, onBlur, style, containerStyle, ...rest }, ref) => {
    const { theme } = useTheme();
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(true);
    const isSecure = Boolean(secureTextEntry);

    const borderColor = error
      ? theme.colors.danger
      : focused
        ? theme.colors.primary
        : theme.colors.border;

    useEffect(() => {
      injectWebAutofillFix(theme.colors.background, theme.colors.text);
    }, [theme.colors.background, theme.colors.text]);

    return (
      <View style={[styles.group, containerStyle]}>
        {label ? (
          <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
            {label}
          </Text>
        ) : null}
        <View
          style={[
            styles.row,
            { backgroundColor: theme.colors.background, borderColor, borderRadius: theme.radii.pill },
          ]}
        >
          <TextInput
            ref={ref}
            placeholderTextColor={theme.colors.textMuted}
            secureTextEntry={isSecure && hidden}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            style={[
              styles.input,
              theme.typography.body,
              { color: theme.colors.text },
              Platform.OS === 'web' ? (WEB_INPUT as any) : null,
              style,
            ]}
            {...rest}
          />
          {isSecure ? (
            <Pressable
              onPress={() => setHidden((h) => !h)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            >
              <Feather
                name={hidden ? 'eye-off' : 'eye'}
                size={20}
                color={theme.colors.textMuted}
              />
            </Pressable>
          ) : null}
        </View>
        {error ? (
          <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>{error}</Text>
        ) : null}
      </View>
    );
  },
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  group: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: HIT_SIZE,
    borderWidth: 1,
    paddingHorizontal: 20,
  },
  input: { flex: 1, paddingVertical: 0 },
});

// Web-only: suppress the browser's default black focus outline so our pill
// border colour is the only visible focus indicator.
const WEB_INPUT = { outlineStyle: 'none', outlineWidth: 0 };
