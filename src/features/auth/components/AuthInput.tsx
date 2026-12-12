import React, { forwardRef, useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { useAuthTheme } from '@/theme/authTheme';
import { injectWebAutofillFix } from '@/utils/webInputFix';

interface AuthInputProps extends TextInputProps {
  label: string;
  error?: string;
}

/** Light/dark pill input with a focus-orange border and a password show/hide toggle. */
export const AuthInput = forwardRef<React.ComponentRef<typeof TextInput>, AuthInputProps>(
  ({ label, error, secureTextEntry, onFocus, onBlur, style, ...rest }, ref) => {
    const { colors, fonts, radii } = useAuthTheme();
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(true);
    const isSecure = Boolean(secureTextEntry);

    const borderColor = error
      ? colors.danger
      : focused
        ? colors.inputFocus
        : colors.inputBorder;

    useEffect(() => {
      injectWebAutofillFix(colors.inputBg, colors.text);
    // Auth colors are fixed constants — no deps needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
      <View style={styles.group}>
        <Text style={[styles.label, { color: colors.label, fontFamily: fonts.medium }]}>
          {label}
        </Text>
        <View
          style={[
            styles.inputRow,
            { backgroundColor: colors.inputBg, borderColor, borderRadius: radii.input },
          ]}
        >
          <TextInput
            ref={ref}
            placeholderTextColor={colors.placeholder}
            secureTextEntry={isSecure && hidden}
            // Remove Android's default underline / focus rectangle drawn by Material theme
            underlineColorAndroid="transparent"
            // Suppress the native autofill / autocomplete popup (Android + iOS)
            autoComplete="off"
            importantForAutofill="no"
            textContentType={isSecure ? 'password' : 'none'}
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
              { color: colors.text, fontFamily: fonts.regular },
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
              <Feather name={hidden ? 'eye-off' : 'eye'} size={20} color={colors.eye} />
            </Pressable>
          ) : null}
        </View>
        {error ? (
          <Text style={[styles.error, { fontFamily: fonts.regular }]}>{error}</Text>
        ) : null}
      </View>
    );
  },
);

AuthInput.displayName = 'AuthInput';

const styles = StyleSheet.create({
  group: { gap: 8 },
  label: { fontSize: 16 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderWidth: 1,
    paddingHorizontal: 20,
  },
  input: { flex: 1, fontSize: 15, letterSpacing: 0.1, paddingVertical: 0 },
  error: { fontSize: 12, color: '#EF4444' },
});

const WEB_INPUT = { outlineStyle: 'none', outlineWidth: 0 };
