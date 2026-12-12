import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { Button, Card, Icon, Screen } from '@/components';
import { useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import { authService } from '@/features/auth/authService';

export const SettingsScreen = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const user = useAppSelector((state) => state.auth.user);

  // Signing out triggers the auth listener in RootNavigator, which clears the session.
  const handleLogout = () => {
    authService.signOut();
  };

  return (
    <Screen edges={['top']}>
      <Text style={[theme.typography.h1, { color: theme.colors.text }]}>Profile</Text>

      <Card style={styles.profileCard}>
        <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
          <Text style={[theme.typography.h2, { color: theme.colors.primaryText }]}>
            {user?.firstName?.charAt(0).toUpperCase() ?? '?'}
          </Text>
        </View>
        <View style={styles.flex}>
          <Text style={[theme.typography.title, { color: theme.colors.text }]}>
            {user?.firstName ?? 'Guest'}
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
            {user?.email ?? 'unknown'}
          </Text>
        </View>
      </Card>

      <Card style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Icon name="moon" size={18} color={theme.colors.text} />
          <Text style={[theme.typography.body, { color: theme.colors.text }]}>Dark mode</Text>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ true: theme.colors.primary, false: theme.colors.border }}
        />
      </Card>

      <View style={styles.spacer} />
      <Button title="Log out" variant="danger" icon="log-out" onPress={handleLogout} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    marginTop: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginTop: 12,
  },
  settingLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  spacer: {
    flex: 1,
  },
});
