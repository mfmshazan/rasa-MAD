import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { Feather } from '@expo/vector-icons';
import * as Updates from 'expo-updates';

import { useTheme } from '@/theme/ThemeContext';

const Fallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  const { theme } = useTheme();

  const handleRestart = async () => {
    if (!__DEV__) {
      // Production: reload the whole JS bundle via expo-updates
      try {
        await Updates.reloadAsync();
        return;
      } catch {
        // Fall through to soft reset below
      }
    }
    // Development / fallback: re-render the tree from the boundary
    resetErrorBoundary();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Icon in a large peach/surfaceAlt circle */}
      <View style={[styles.iconCircle, { backgroundColor: theme.colors.surfaceAlt }]}>
        <Feather name="alert-octagon" size={40} color={theme.colors.danger} />
      </View>

      {/* Heading */}
      <Text
        style={[
          styles.title,
          { fontFamily: theme.fonts.bold, color: theme.colors.text },
        ]}
      >
        Something went wrong
      </Text>

      {/* Message */}
      <Text
        style={[
          styles.subtitle,
          { fontFamily: theme.fonts.regular, color: theme.colors.textMuted },
        ]}
      >
        The app hit an unexpected error. Tap below to restart — if the problem
        keeps happening, try reinstalling the app.
      </Text>

      {/* Dev-only error details */}
      {__DEV__ ? (
        <Text
          style={[
            styles.devError,
            { fontFamily: theme.fonts.regular, color: theme.colors.danger },
          ]}
        >
          {error instanceof Error ? error.message : String(error)}
        </Text>
      ) : null}

      {/* Restart pill button */}
      <Pressable
        accessibilityRole="button"
        onPress={handleRestart}
        style={({ pressed }) => [
          styles.btn,
          {
            backgroundColor: theme.colors.primary,
            borderRadius: theme.radii.pill,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Feather name="refresh-cw" size={16} color="#FFFFFF" />
        <Text style={[styles.btnText, { fontFamily: theme.fonts.semibold }]}>
          Restart app
        </Text>
      </Pressable>
    </View>
  );
};

/**
 * App-wide error boundary. A render crash shows a recoverable full-screen state
 * instead of a white screen. "Restart app" reloads the JS bundle via expo-updates
 * in production and soft-resets the boundary in development.
 */
export const AppErrorBoundary = ({ children }: { children: React.ReactNode }) => (
  <ErrorBoundary
    FallbackComponent={Fallback}
    onError={(err) => {
      if (__DEV__) console.error('[AppErrorBoundary]', err);
    }}
  >
    {children}
  </ErrorBoundary>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 36,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    textAlign: 'center',
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
  },
  devError: {
    fontSize: 12,
    textAlign: 'center',
    maxWidth: 320,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginTop: 4,
  },
  btnText: {
    fontSize: 15,
    color: '#FFFFFF',
  },
});
