import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';

import { useTheme } from '@/theme/ThemeContext';
import { Button } from './Button';
import { Icon } from './Icon';

const Fallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Icon name="alert-octagon" size={48} color={theme.colors.danger} />
      <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Something broke</Text>
      <Text
        style={[theme.typography.body, { color: theme.colors.textMuted, textAlign: 'center' }]}
      >
        The app hit an unexpected error. You can try again — if it keeps happening, restart the app.
      </Text>
      {__DEV__ ? (
        <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>
          {error instanceof Error ? error.message : String(error)}
        </Text>
      ) : null}
      <Button title="Try again" icon="refresh-cw" onPress={resetErrorBoundary} />
    </View>
  );
};

/**
 * App-wide error boundary so a render crash shows a recoverable screen instead of a white
 * screen. In production this is also where a crash reporter (e.g. Sentry) would be notified.
 */
export const AppErrorBoundary = ({ children }: { children: React.ReactNode }) => (
  <ErrorBoundary
    FallbackComponent={Fallback}
    onError={(error) => {
      // TODO(observability): forward to Sentry once crash reporting is wired up.
      if (__DEV__) {
        console.error('Uncaught UI error:', error);
      }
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
    gap: 14,
    padding: 24,
  },
});
