import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';

import { SplashLoader } from '@/components';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import { authService, mapUser } from '@/features/auth/authService';
import { clearCredentials, setCredentials } from '@/features/auth/authSlice';
import {
  clearFavourites,
  loadFavourites,
  recoverPendingPhoto,
} from '@/features/favourites/favouritesThunks';
import { AuthStack } from './AuthStack';
import { AppTabs } from './AppTabs';

export const RootNavigator = () => {
  const dispatch = useAppDispatch();
  const { theme, isDark } = useTheme();
  const { token, isBootstrapping } = useAppSelector((state) => state.auth);

  // A single Supabase listener drives auth state: it fires INITIAL_SESSION on launch
  // (restoring any saved session), then SIGNED_IN / SIGNED_OUT / TOKEN_REFRESHED as they happen.
  useEffect(() => {
    const { data } = authService.onAuthStateChange((_event, session) => {
      if (session) {
        dispatch(
          setCredentials({ token: session.access_token, user: mapUser(session.user) }),
        );
        // Load favourites, then recover any note photo whose pick was interrupted by Android
        // destroying the app (recovery needs the favourite present, so it runs afterwards).
        void (async () => {
          await dispatch(loadFavourites());
          await dispatch(recoverPendingPhoto());
        })();
      } else {
        dispatch(clearCredentials());
        dispatch(clearFavourites());
      }
    });
    return () => data.subscription.unsubscribe();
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
    return <SplashLoader />;
  }

  return (
    <NavigationContainer theme={themedNavTheme}>
      {token ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
};
