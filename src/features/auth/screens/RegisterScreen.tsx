import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AgreementCheckbox, Button, Input, Screen, SocialRow } from '@/components';
import { useTheme } from '@/theme/ThemeContext';
import type { AuthStackScreenProps } from '@/navigation/types';
import { authService } from '../authService';
import { RegisterForm, registerSchema } from '../validation';

export const RegisterScreen = ({ navigation }: AuthStackScreenProps<'Register'>) => {
  const { theme } = useTheme();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [agreed, setAgreed] = React.useState(false);
  const [agreeError, setAgreeError] = React.useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterForm) => {
    if (!agreed) {
      setAgreeError('Please accept the User Agreement to continue.');
      return;
    }
    setAgreeError(null);
    setServerError(null);
    setSubmitting(true);
    const { data, error } = await authService.signUp(values.email, values.password);
    setSubmitting(false);

    if (error) {
      setServerError(error.message);
      return;
    }

    // If the project requires email confirmation, there's no session yet.
    if (!data.session) {
      Alert.alert(
        'Confirm your email',
        'We sent you a confirmation link. Tap it, then log in.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }],
      );
      return;
    }
    // Otherwise the auth listener in RootNavigator logs us straight in.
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
              Create an account to save recipes with your own notes and photos.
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
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Confirm Password"
                placeholder="Re-enter your password"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <AgreementCheckbox checked={agreed} onChange={setAgreed} error={agreeError ?? undefined} />

          {serverError ? (
            <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>
              {serverError}
            </Text>
          ) : null}

          <Button title="Sign up" onPress={handleSubmit(onSubmit)} loading={submitting} />

          <SocialRow prompt="Sign up with" />

          <View style={styles.footer}>
            <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
              Already have an account?{' '}
            </Text>
            <Text
              style={[theme.typography.caption, styles.link, { color: theme.colors.primary }]}
              onPress={() => navigation.navigate('Login')}
            >
              Sign In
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
    gap: 14,
    flexGrow: 1,
    justifyContent: 'center',
  },
  header: { gap: 6, marginBottom: 8, alignItems: 'center' },
  wordmark: { fontSize: 40, fontWeight: '800' },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  link: { fontWeight: '700' },
});
