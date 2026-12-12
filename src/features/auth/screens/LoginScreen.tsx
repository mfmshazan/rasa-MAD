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

import { Button, Input, Screen } from '@/components';
import { useTheme } from '@/theme/ThemeContext';
import type { AuthStackScreenProps } from '@/navigation/types';
import { authService } from '../authService';
import { LoginForm, loginSchema } from '../validation';

export const LoginScreen = ({ navigation }: AuthStackScreenProps<'Login'>) => {
  const { theme } = useTheme();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    setSubmitting(true);
    // On success, the auth state listener in RootNavigator moves us into the app.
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
            <Text style={[theme.typography.h1, { color: theme.colors.primary }]}>Rasa</Text>
            <Text style={[theme.typography.body, { color: theme.colors.textMuted }]}>
              Discover recipes and save your favourites.
            </Text>
          </View>

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email"
                placeholder="you@example.com"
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
                placeholder="••••••••"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />

          {serverError ? (
            <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>
              {serverError}
            </Text>
          ) : null}

          <Button title="Log in" onPress={handleSubmit(onSubmit)} loading={submitting} />

          <Button
            title="New here? Create an account"
            variant="secondary"
            onPress={() => navigation.navigate('Register')}
          />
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
  header: {
    gap: 6,
    marginBottom: 12,
  },
});
