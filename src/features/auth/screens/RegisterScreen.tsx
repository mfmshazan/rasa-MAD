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

import { Button, Input, Screen } from '@/components';
import { useTheme } from '@/theme/ThemeContext';
import type { AuthStackScreenProps } from '@/navigation/types';
import { authService } from '../authService';
import { RegisterForm, registerSchema } from '../validation';

export const RegisterScreen = ({ navigation }: AuthStackScreenProps<'Register'>) => {
  const { theme } = useTheme();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterForm) => {
    setServerError(null);
    setSubmitting(true);
    const { data, error } = await authService.signUp(
      values.email,
      values.password,
      values.firstName,
    );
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
            <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
              Create account
            </Text>
            <Text style={[theme.typography.body, { color: theme.colors.textMuted }]}>
              Join Rasa to save recipes with your own notes and photos.
            </Text>
          </View>

          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="First name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.firstName?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email"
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
                label="Confirm password"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          {serverError ? (
            <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>
              {serverError}
            </Text>
          ) : null}

          <Button title="Create account" onPress={handleSubmit(onSubmit)} loading={submitting} />
          <Button
            title="Back to login"
            variant="secondary"
            onPress={() => navigation.navigate('Login')}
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
    gap: 14,
    flexGrow: 1,
    justifyContent: 'center',
  },
  header: {
    gap: 6,
    marginBottom: 8,
  },
});
