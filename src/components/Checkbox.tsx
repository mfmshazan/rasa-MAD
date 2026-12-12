import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { showComingSoon } from '@/utils/comingSoon';
import { Icon } from './Icon';

interface AgreementCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
}

/** "I read and agreed to the User Agreement and privacy policy" checkbox. */
export const AgreementCheckbox = ({ checked, onChange, error }: AgreementCheckboxProps) => {
  const { theme } = useTheme();
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Pressable
          onPress={() => onChange(!checked)}
          hitSlop={8}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          style={[
            styles.box,
            {
              borderColor: error ? theme.colors.danger : theme.colors.border,
              backgroundColor: checked ? theme.colors.primary : 'transparent',
              borderRadius: theme.radii.sm,
            },
          ]}
        >
          {checked ? <Icon name="check" size={14} color={theme.colors.primaryText} /> : null}
        </Pressable>
        <Text style={[theme.typography.caption, styles.label, { color: theme.colors.textMuted }]}>
          I read and agreed to the{' '}
          <Text
            style={{ color: theme.colors.primary }}
            onPress={() => showComingSoon('The User Agreement')}
          >
            User Agreement
          </Text>{' '}
          and{' '}
          <Text
            style={{ color: theme.colors.primary }}
            onPress={() => showComingSoon('The privacy policy')}
          >
            privacy policy
          </Text>
        </Text>
      </View>
      {error ? (
        <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>{error}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  box: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  label: { flex: 1, lineHeight: 18 },
});
