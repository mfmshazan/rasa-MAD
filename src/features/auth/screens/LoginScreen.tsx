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
import { useAppDispatch } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import type { AuthStackScreenProps } from '@/navigation/types';
import { useLoginMutation } from '../authApi';
import { setCredentials } from '../authSlice';
import { saveToken } from '../secureToken';
import { LoginForm, loginSchema } from '../validation';

export const LoginScreen = ({ navigation }: AuthStackScreenProps<'Login'>) => {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    try {
      const result = await login(values).unwrap();
      await saveToken(result.accessToken);
      dispatch(
        setCredentials({
          token: result.accessToken,
          user: {
            id: result.id,
            username: result.username,
            firstName: result.firstName,
            email: result.email,
            image: result.image,
          },
        }),
      );
    } catch {
      setServerError('Invalid username or password. Please try again.');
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
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Username"
                placeholder="emilys"
                autoCapitalize="none"
                autoCorrect={false}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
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

          <Button title="Log in" onPress={handleSubmit(onSubmit)} loading={isLoading} />

          <Button
            title="New here? Create an account"
            variant="secondary"
            onPress={() => navigation.navigate('Register')}
          />

          <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
            Demo login: emilys / emilyspass
          </Text>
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
