import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

import { GoogleIcon } from '@/components';
import { useAuthTheme } from '@/theme/authTheme';
import { showComingSoon } from '@/utils/comingSoon';

/** Facebook / Google / Twitter buttons — placeholders that nudge users to email sign-in. */
export const AuthSocialButtons = () => {
  const { colors, radii } = useAuthTheme();
  const circle = [
    styles.circle,
    { backgroundColor: colors.socialCircle, borderRadius: radii.social },
  ];
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sign in with Facebook"
        onPress={() => showComingSoon('Facebook sign-in')}
        style={circle}
      >
        <FontAwesome name="facebook" size={24} color={colors.facebook} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sign in with Google"
        onPress={() => showComingSoon('Google sign-in')}
        style={circle}
      >
        <GoogleIcon size={24} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sign in with Twitter"
        onPress={() => showComingSoon('Twitter sign-in')}
        style={circle}
      >
        <FontAwesome name="twitter" size={24} color={colors.twitter} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
  circle: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
});
