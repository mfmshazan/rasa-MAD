import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

import { useTheme } from '@/theme/ThemeContext';
import { showComingSoon } from '@/utils/comingSoon';

type Brand = 'facebook' | 'google' | 'twitter';

const BRANDS: { name: Brand; label: string; color: string }[] = [
  { name: 'facebook', label: 'Facebook', color: '#1877F2' },
  { name: 'google', label: 'Google', color: '#DB4437' },
  { name: 'twitter', label: 'Twitter', color: '#1DA1F2' },
];

/**
 * Social sign-in buttons. These aren't wired to real OAuth yet, so tapping one shows a
 * "coming soon" message that points the user back to email/password.
 */
export const SocialRow = ({ prompt = 'Sign in with' }: { prompt?: string }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <View style={styles.dividerRow}>
        <View style={[styles.line, { backgroundColor: theme.colors.border }]} />
        <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>{prompt}</Text>
        <View style={[styles.line, { backgroundColor: theme.colors.border }]} />
      </View>
      <View style={styles.row}>
        {BRANDS.map((brand) => (
          <Pressable
            key={brand.name}
            onPress={() => showComingSoon(`${brand.label} sign-in`)}
            accessibilityRole="button"
            accessibilityLabel={`Sign in with ${brand.label}`}
            style={[
              styles.circle,
              { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border },
            ]}
          >
            <FontAwesome name={brand.name} size={22} color={brand.color} />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 14 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
  circle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
