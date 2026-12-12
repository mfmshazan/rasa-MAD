import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AgreementCheckbox, Button, Input, Screen, SocialRow } from '@/components';
import { useTheme } from '@/theme/ThemeContext';
import { showComingSoon } from '@/utils/comingSoon';
import type { AuthStackScreenProps } from '@/navigation/types';
import { authService } from '../authService';
import { LoginForm, loginSchema } from '../validation';

export const LoginScreen = ({ navigation }: AuthStackScreenProps<'Login'>) => {
  const { theme } = useTheme();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [agreed, setAgreed] = React.useState(false);
  const [agreeError, setAgreeError] = React.useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    if (!agreed) {
      setAgreeError('Please accept the User Agreement to continue.');
      return;
    }
    setAgreeError(null);
    setServerError(null);
    setSubmitting(true);
    // On success, the auth listener in RootNavigator moves us into the app.
    const { error } = await authService.signIn(values.email, values.password);
    setSubmitting(false);
    if (error) {
      setServerError(
        /confirm/i.test(error.message)
          ? 'Please confirm your email first, then log in.'
          : 'Invalid email or password. Please try again.',
      );
    }
  };

  return (
    <Screen padded={false}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={[styles.wordmark, { color: theme.colors.primary }]}>Rasa.</Text>
            <Text style={[theme.typography.body, { color: theme.colors.textMuted }]}>
              Welcome back — log in to your recipes.
            </Text>
          </View>

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email Address"
                placeholder="Enter your email address"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Password"
                placeholder="Enter your password"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />

          <Text
            style={[styles.forgot, theme.typography.caption, { color: theme.colors.primary }]}
            onPress={() => showComingSoon('Password reset')}
          >
            Forgot password?
          </Text>

          <AgreementCheckbox checked={agreed} onChange={setAgreed} error={agreeError ?? undefined} />

          {serverError ? (
            <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>
              {serverError}
            </Text>
          ) : null}

          <Button title="Sign in" onPress={handleSubmit(onSubmit)} loading={submitting} />

          <SocialRow prompt="Sign in with" />

          <View style={styles.footer}>
            <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
              Don&apos;t have an account?{' '}
            </Text>
            <Text
              style={[theme.typography.caption, styles.link, { color: theme.colors.primary }]}
              onPress={() => navigation.navigate('Register')}
            >
              Sign Up
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: 24,
    gap: 16,
    flexGrow: 1,
    justifyContent: 'center',
  },
  header: { gap: 6, marginBottom: 12, alignItems: 'center' },
  wordmark: { fontSize: 40, fontWeight: '800' },
  forgot: { textAlign: 'right', fontWeight: '600', marginTop: -6 },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  link: { fontWeight: '700' },
});
