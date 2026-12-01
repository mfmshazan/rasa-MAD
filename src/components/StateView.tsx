import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { Button } from './Button';
import { Icon, FeatherName } from './Icon';

interface LoadingProps {
  message?: string;
}

export const LoadingView = ({ message = 'Loading…' }: LoadingProps) => {
  const { theme } = useTheme();
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={[theme.typography.body, { color: theme.colors.textMuted }]}>
        {message}
      </Text>
    </View>
  );
};

interface MessageViewProps {
  icon: FeatherName;
  title: string;
  subtitle?: string;
  onRetry?: () => void;
}

/** Shared presentational view used for both error (with retry) and empty states. */
const MessageView = ({ icon, title, subtitle, onRetry }: MessageViewProps) => {
  const { theme } = useTheme();
  return (
    <View style={styles.center}>
      <Icon name={icon} size={40} color={theme.colors.textMuted} />
      <Text style={[theme.typography.title, { color: theme.colors.text }]}>{title}</Text>
      {subtitle ? (
        <Text
          style={[
            theme.typography.body,
            { color: theme.colors.textMuted, textAlign: 'center' },
          ]}
        >
          {subtitle}
        </Text>
      ) : null}
      {onRetry ? (
        <Button title="Try again" icon="refresh-cw" variant="secondary" onPress={onRetry} />
      ) : null}
    </View>
  );
};

export const ErrorView = ({
  title = 'Something went wrong',
  subtitle = 'Please check your connection and try again.',
  onRetry,
}: {
  title?: string;
  subtitle?: string;
  onRetry?: () => void;
}) => <MessageView icon="alert-triangle" title={title} subtitle={subtitle} onRetry={onRetry} />;

export const EmptyView = ({
  title = 'Nothing here yet',
  subtitle,
  icon = 'inbox',
}: {
  title?: string;
  subtitle?: string;
  icon?: FeatherName;
}) => <MessageView icon={icon} title={title} subtitle={subtitle} />;

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
});
