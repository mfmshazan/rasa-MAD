import React from 'react';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { Button, SocialRow } from '@/components';
import { useTheme } from '@/theme/ThemeContext';
import type { AuthStackScreenProps } from '@/navigation/types';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80';

export const WelcomeScreen = ({ navigation }: AuthStackScreenProps<'Welcome'>) => {
  const { theme } = useTheme();
  return (
    <View style={styles.flex}>
      <StatusBar style="light" />
      <ImageBackground
        source={{ uri: HERO_IMAGE }}
        style={styles.flex}
        imageStyle={styles.image}
      >
        <View style={styles.overlay} />
        <SafeAreaView style={styles.safe}>
          <View style={styles.brand}>
            <Text style={styles.wordmark}>
              Rasa<Text style={{ color: theme.colors.primary }}>.</Text>
            </Text>
            <Text style={styles.tagline}>Discover recipes you&apos;ll love — and keep them close.</Text>
          </View>

          <View style={styles.actions}>
            <Button title="Get started" onPress={() => navigation.navigate('Login')} />
            <SocialRow prompt="Sign in with" />
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don&apos;t have an account? </Text>
              <Text
                style={[styles.footerText, styles.link, { color: theme.colors.primary }]}
                onPress={() => navigation.navigate('Register')}
              >
                Sign Up
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  image: { resizeMode: 'cover' },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 24,
  },
  brand: {
    marginTop: 48,
    alignItems: 'center',
    gap: 10,
  },
  wordmark: {
    fontSize: 44,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 15,
    color: '#F3F4F6',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  actions: { gap: 18 },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { fontSize: 13, color: '#F3F4F6' },
  link: { fontWeight: '700' },
});
