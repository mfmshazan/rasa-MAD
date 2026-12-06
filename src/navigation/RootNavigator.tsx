import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';

import { LoadingView } from '@/components';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import { authApi } from '@/features/auth/authApi';
import { bootstrapFinished, setCredentials } from '@/features/auth/authSlice';
import { deleteToken, getToken } from '@/features/auth/secureToken';
import { AuthStack } from './AuthStack';
import { AppTabs } from './AppTabs';

export const RootNavigator = () => {
  const dispatch = useAppDispatch();
  const { theme, isDark } = useTheme();
  const { token, isBootstrapping } = useAppSelector((state) => state.auth);

  // On cold start, try to restore a session from the securely stored token.
  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const storedToken = await getToken();
      if (!storedToken) {
        dispatch(bootstrapFinished());
        return;
      }
      try {
        const me = await dispatch(authApi.endpoints.getMe.initiate(storedToken)).unwrap();
        if (!active) {
          return;
        }
        dispatch(
          setCredentials({
            token: storedToken,
            user: {
              id: me.id,
              username: me.username,
              firstName: me.firstName,
              email: me.email,
              image: me.image,
            },
          }),
        );
      } catch {
        await deleteToken();
        dispatch(bootstrapFinished());
      }
    };
    restoreSession();
    return () => {
      active = false;
    };
  }, [dispatch]);

  const navTheme = isDark ? DarkTheme : DefaultTheme;
  const themedNavTheme = {
    ...navTheme,
    colors: {
      ...navTheme.colors,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      primary: theme.colors.primary,
    },
  };

  if (isBootstrapping) {
    return <LoadingView message="Starting Rasa…" />;
  }

  return (
    <NavigationContainer theme={themedNavTheme}>
      {token ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
};
