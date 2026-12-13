import React, { useEffect, useMemo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { brand } from '@/theme/brand';
import { RasaLogo } from './RasaLogo';

/**
 * Startup / boot loader shown while fonts are loading and while the Supabase session
 * is being restored. Orange background + white Rasa wordmark with a gentle scale pulse.
 * Matches the expo splash screen colour (#F4511E) so there's no visible colour change
 * when the native splash dismisses and this component appears.
 */
export const SplashLoader = () => {
  const scale = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.07,
          duration: 950,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 950,
          useNativeDriver: true,
        }),
      ]),
    ).start();
    return () => scale.stopAnimation();
  }, [scale]);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Animated.View style={{ transform: [{ scale }] }}>
        {/* variant="dark" = white letters, designed for the orange background */}
        <RasaLogo variant="dark" size={72} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: brand.deepOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
