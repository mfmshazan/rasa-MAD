import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';

import { useAuthTheme } from '@/theme/authTheme';
import type { AuthStackScreenProps } from '@/navigation/types';
import { AuthDivider, AuthSocialButtons } from '../components';

const HERO_IMAGE = require('../../../../assets/images/welcome-hero.jpg');
const HERO_TOP_SCRIM = 'rgba(0,0,0,0.45)';

export const WelcomeScreen = ({ navigation }: AuthStackScreenProps<'Welcome'>) => {
  const insets = useSafeAreaInsets();
  const { colors, fonts } = useAuthTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.screenBg }]}>
      <StatusBar style="light" />

      {/* Hero: image fills the top ~58% and fades into the themed section below. */}
      <View style={styles.hero}>
        <Image source={HERO_IMAGE} style={styles.heroImage} contentFit="cover" />
        <LinearGradient
          colors={[HERO_TOP_SCRIM, 'transparent'] as const}
          style={styles.topScrim}
          pointerEvents="none"
        />
        <LinearGradient
          colors={['transparent', colors.screenBg] as const}
          style={styles.bottomFade}
          pointerEvents="none"
        />
        <View style={[styles.titleWrap, { paddingTop: insets.top + 24 }]}>
          <Text style={[styles.tagline, { fontFamily: fonts.regular }]}>
            Discover recipes you&apos;ll love — and keep them close.
          </Text>
        </View>
      </View>

      {/* Themed bottom section. */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 24 }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Login')}
          style={({ pressed }) => [
            styles.cta,
            { backgroundColor: colors.orange, shadowColor: colors.orange, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Text style={[styles.ctaText, { color: colors.white, fontFamily: fonts.medium }]}>
            Get started
          </Text>
        </Pressable>

        <AuthDivider label="Sign in with" />
        <AuthSocialButtons />

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.footerGrey, fontFamily: fonts.regular }]}>
            Don&apos;t have an account?{' '}
          </Text>
          <Text
            style={[styles.footerLink, { color: colors.link, fontFamily: fonts.semibold }]}
            onPress={() => navigation.navigate('Register')}
          >
            Sign Up
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { height: '55%' },
  heroImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  topScrim: { position: 'absolute', top: 0, left: 0, right: 0, height: '45%' },
  bottomFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '35%' },
  titleWrap: { alignItems: 'center', paddingHorizontal: 24 },
  tagline: { fontSize: 14, lineHeight: 20, color: '#F3F4F6', textAlign: 'center', maxWidth: 300 },
  bottom: { flex: 1, paddingHorizontal: 24, paddingTop: 24, gap: 24, alignItems: 'stretch' },
  cta: {
    alignSelf: 'center',
    width: '64%',
    height: 56,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  ctaText: { fontSize: 18 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto' },
  footerText: { fontSize: 14 },
  footerLink: { fontSize: 14 },
});
