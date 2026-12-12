import React, { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import * as Haptics from 'expo-haptics';

import { useTheme } from '@/theme/ThemeContext';
import { HIT_SIZE } from '@/theme/tokens';
import { Icon } from './Icon';

interface FavouriteButtonProps {
  isFavourite: boolean;
  onToggle: () => void;
}

/**
 * Full-width favourite toggle with a springy "pop" on the heart and haptic feedback.
 * Uses the built-in Animated API (no extra native deps) for a smooth, low-risk interaction.
 */
export const FavouriteButton = ({ isFavourite, onToggle }: FavouriteButtonProps) => {
  const { theme } = useTheme();
  // Lazy state init keeps one stable Animated.Value without reading a ref during render.
  const [scale] = useState(() => new Animated.Value(1));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Pop the heart: quickly shrink then spring back.
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.8, duration: 90, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 3, tension: 140, useNativeDriver: true }),
    ]).start();
    onToggle();
  };

  const backgroundColor = isFavourite ? theme.colors.danger : theme.colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isFavourite }}
      accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, borderRadius: theme.radii.md, opacity: pressed ? 0.9 : 1 },
      ]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Icon
          name="heart"
          size={20}
          color={theme.colors.primaryText}
        />
      </Animated.View>
      <Text style={[theme.typography.button, { color: theme.colors.primaryText }]}>
        {isFavourite ? 'Saved to favourites' : 'Add to favourites'}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: HIT_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 20,
  },
});
