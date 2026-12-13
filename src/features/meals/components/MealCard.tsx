import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '@/theme/ThemeContext';
import type { MealSummary } from '../types';

interface MealCardProps {
  meal: MealSummary;
  isFavourite: boolean;
  onPress: () => void;
  onFavouritePress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const MealCard = ({ meal, isFavourite, onPress, onFavouritePress }: MealCardProps) => {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }), [scale]);

  const handlePressIn = () => {
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
  };
  const handlePressOut = () => {
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return (
    <Animated.View style={[styles.wrapper, animatedStyle]}>
      <AnimatedPressable
        accessibilityRole="button"
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: 20,
            borderWidth: theme.scheme === 'dark' ? StyleSheet.hairlineWidth : 0,
            borderColor: theme.colors.border,
          },
          theme.shadows.card,
        ]}
      >
        <Image
          source={{ uri: meal.strMealThumb }}
          style={styles.image}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={0}
        />

        {/* Heart button floating top-right */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
          onPress={onFavouritePress}
          hitSlop={8}
          style={[
            styles.heartBtn,
            {
              backgroundColor: isFavourite
                ? theme.colors.primary
                : 'rgba(0,0,0,0.35)',
            },
          ]}
        >
          <Text style={[styles.heartIcon, { color: '#FFFFFF' }]}>
            {isFavourite ? '♥' : '♡'}
          </Text>
        </Pressable>

        <View style={styles.body}>
          <Text
            numberOfLines={2}
            style={[
              styles.name,
              { fontFamily: theme.fonts.semibold, color: theme.colors.text },
            ]}
          >
            {meal.strMeal}
          </Text>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  card: { overflow: 'hidden' },
  image: { width: '100%', aspectRatio: 1 },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartIcon: { fontSize: 16, lineHeight: 18 },
  body: { padding: 10 },
  name: { fontSize: 15, lineHeight: 20 },
});
