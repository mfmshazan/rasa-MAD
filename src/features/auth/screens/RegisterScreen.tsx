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
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { RasaLogo } from '@/components';
import { useAuthTheme } from '@/theme/authTheme';
import type { AuthStackScreenProps } from '@/navigation/types';
import {
  AuthButton,
  AuthDivider,
  AuthInput,
  AuthSocialButtons,
  AuthTermsCheckbox,
} from '../components';
import { authService } from '../authService';
import { RegisterForm, registerSchema } from '../validation';

export const RegisterScreen = ({ navigation }: AuthStackScreenProps<'Register'>) => {
  const { colors, fonts, isDark } = useAuthTheme();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [agreed, setAgreed] = React.useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterForm) => {
    setServerError(null);
    setSubmitting(true);
    const { data, error } = await authService.signUp(values.email, values.password);
    setSubmitting(false);
    if (error) {
      setServerError(error.message);
      return;
    }
    if (!data.session) {
      Alert.alert(
        'Confirm your email',
        'We sent you a confirmation link. Tap it, then log in.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }],
      );
      return;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.screenBg }]} edges={['top', 'bottom']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logo}>
            <RasaLogo variant="light" size={64} />
          </View>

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
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <AuthInput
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

          <AuthTermsCheckbox checked={agreed} onChange={setAgreed} />

          {serverError ? (
            <Text style={[styles.serverError, { color: colors.danger, fontFamily: fonts.regular }]}>
              {serverError}
            </Text>
          ) : null}

          <AuthButton
            title="Sign up"
            onPress={handleSubmit(onSubmit)}
            loading={submitting}
            disabled={!isValid || !agreed}
          />

          <AuthDivider label="Sign up with" />
          <AuthSocialButtons />

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.footerGrey, fontFamily: fonts.regular }]}>
              Already have an account?{' '}
            </Text>
            <Text
              style={[styles.footerLink, { color: colors.link, fontFamily: fonts.semibold }]}
              onPress={() => navigation.navigate('Login')}
            >
              Sign In
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 20, gap: 16, flexGrow: 1 },
  logo: { alignItems: 'center', marginVertical: 16 },
  serverError: { fontSize: 13 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingTop: 12 },
  footerText: { fontSize: 14 },
  footerLink: { fontSize: 14 },
});
