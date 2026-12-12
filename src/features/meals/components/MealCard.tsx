import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { Card, Icon } from '@/components';
import { useTheme } from '@/theme/ThemeContext';
import type { MealSummary } from '../types';

interface MealCardProps {
  meal: MealSummary;
  isFavourite: boolean;
  onPress: () => void;
}

export const MealCard = ({ meal, isFavourite, onPress }: MealCardProps) => {
  const { theme } = useTheme();
  return (
    <Card onPress={onPress} style={styles.card}>
      <Image
        source={{ uri: meal.strMealThumb }}
        style={styles.image}
        contentFit="cover"
        transition={200}
      />
      {isFavourite ? (
        <View style={[styles.badge, { backgroundColor: theme.colors.overlay }]}>
          <Icon name="heart" size={16} color={theme.colors.primaryText} />
        </View>
      ) : null}
      <View style={styles.body}>
        <Text
          numberOfLines={2}
          style={[theme.typography.title, { color: theme.colors.text }]}
        >
          {meal.strMeal}
        </Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 12,
  },
});
