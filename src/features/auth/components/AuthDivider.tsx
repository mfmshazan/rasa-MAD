import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuthTheme } from '@/theme/authTheme';

/** "Sign in with" / "Sign up with" divider with thin lines on either side. */
export const AuthDivider = ({ label }: { label: string }) => {
  const { colors, fonts } = useAuthTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.line, { backgroundColor: colors.divider }]} />
      <Text style={[styles.text, { color: colors.dividerText, fontFamily: fonts.medium }]}>
        {label}
      </Text>
      <View style={[styles.line, { backgroundColor: colors.divider }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  line: { flex: 1, height: 1 },
  text: { marginHorizontal: 12, fontSize: 14 },
});
