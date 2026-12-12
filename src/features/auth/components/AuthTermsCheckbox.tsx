import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { useAuthTheme } from '@/theme/authTheme';
import { showComingSoon } from '@/utils/comingSoon';

interface AuthTermsCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Rounded-square terms checkbox with tappable User Agreement / privacy policy links. */
export const AuthTermsCheckbox = ({ checked, onChange }: AuthTermsCheckboxProps) => {
  const { colors, fonts, radii } = useAuthTheme();
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => onChange(!checked)}
        hitSlop={8}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        style={[
          styles.box,
          {
            borderRadius: radii.checkbox,
            borderColor: checked ? colors.orange : colors.checkboxBorder,
            backgroundColor: checked ? colors.orange : 'transparent',
          },
        ]}
      >
        {checked ? <Feather name="check" size={14} color={colors.white} /> : null}
      </Pressable>
      <Text style={[styles.text, { color: colors.footerGrey, fontFamily: fonts.regular }]}>
        I read and agreed to{' '}
        <Text
          style={[styles.link, { color: colors.link, fontFamily: fonts.medium }]}
          onPress={() => showComingSoon('The User Agreement')}
        >
          User Agreement
        </Text>{' '}
        and{' '}
        <Text
          style={[styles.link, { color: colors.link, fontFamily: fonts.medium }]}
          onPress={() => showComingSoon('The privacy policy')}
        >
          privacy policy
        </Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  box: {
    width: 20,
    height: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  text: { flex: 1, fontSize: 14, lineHeight: 20 },
  link: {},
});
