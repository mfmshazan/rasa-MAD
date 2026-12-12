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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { RasaLogo } from '@/components';
import { useAuthTheme } from '@/theme/authTheme';
import { showComingSoon } from '@/utils/comingSoon';
import type { AuthStackScreenProps } from '@/navigation/types';
import {
  AuthButton,
  AuthDivider,
  AuthInput,
  AuthSocialButtons,
} from '../components';
import { authService } from '../authService';
import { LoginForm, loginSchema } from '../validation';

export const LoginScreen = ({ navigation }: AuthStackScreenProps<'Login'>) => {
  const insets = useSafeAreaInsets();
  const { colors, fonts, radii } = useAuthTheme();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    setSubmitting(true);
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
    <View style={[styles.container, { backgroundColor: colors.orange }]}>
      <StatusBar style="light" />

      <View style={[styles.header, { paddingTop: insets.top }]}>
        <RasaLogo variant="dark" size={72} />
      </View>

      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.sheetBg, borderTopLeftRadius: radii.sheet, borderTopRightRadius: radii.sheet },
        ]}
      >
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <AuthInput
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
                <AuthInput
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
              style={[styles.forgot, { color: colors.link, fontFamily: fonts.medium }]}
              onPress={() => showComingSoon('Password reset')}
            >
              Forgot password
            </Text>

            {serverError ? (
              <Text style={[styles.serverError, { color: colors.danger, fontFamily: fonts.regular }]}>
                {serverError}
              </Text>
            ) : null}

            <AuthButton
              title="Sign in"
              onPress={handleSubmit(onSubmit)}
              loading={submitting}
              disabled={!isValid}
            />

            <AuthDivider label="Sign in with" />
            <AuthSocialButtons />

            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.footerGrey, fontFamily: fonts.regular }]}>
                Don&apos;t have an account?{' '}
              </Text>
              <Text
                style={[styles.footerLink, { color: colors.link, fontFamily: fonts.semibold }]}
                onPress={() => navigation.navigate('Register')}
              >
                Sign Up
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: { height: '28%', alignItems: 'center', justifyContent: 'center' },
  sheet: {
    flex: 1,
    marginTop: -24,
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  content: { padding: 20, paddingTop: 28, gap: 16, flexGrow: 1 },
  forgot: { textAlign: 'right', marginTop: -4, fontSize: 14 },
  serverError: { fontSize: 13 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingTop: 12 },
  footerText: { fontSize: 14 },
  footerLink: { fontSize: 14 },
});
