import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { useTheme } from '@/theme/ThemeContext';
import type { Category } from '../types';

interface CategoryChipsProps {
  categories: Category[];
  selected: string;
  onSelect: (category: string) => void;
}

export const CategoryChips = ({ categories, selected, onSelect }: CategoryChipsProps) => {
  const { theme } = useTheme();

  const allActive = selected === '';

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {/* "All" chip — always first, no thumbnail */}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: allActive }}
        onPress={() => onSelect('')}
        style={({ pressed }) => [
          styles.chip,
          {
            backgroundColor: allActive ? theme.colors.primary : theme.colors.surface,
            borderColor: allActive ? theme.colors.primary : theme.colors.border,
            borderRadius: theme.radii.pill,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <Text
          style={[
            styles.label,
            {
              fontFamily: theme.fonts.semibold,
              color: allActive ? theme.colors.primaryText : theme.colors.text,
            },
          ]}
        >
          All
        </Text>
      </Pressable>

      {categories.map((category) => {
        const isActive = category.name === selected;
        return (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(category.name)}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: isActive ? theme.colors.primary : theme.colors.surface,
                borderColor: isActive ? theme.colors.primary : theme.colors.border,
                borderRadius: theme.radii.pill,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            {category.thumbnail ? (
              <View style={styles.thumbWrap}>
                <Image
                  source={{ uri: category.thumbnail }}
                  style={styles.thumb}
                  contentFit="cover"
                  transition={200}
                  placeholderContentFit="cover"
                />
              </View>
            ) : null}
            <Text
              style={[
                styles.label,
                {
                  fontFamily: theme.fonts.semibold,
                  color: isActive ? theme.colors.primaryText : theme.colors.text,
                },
              ]}
            >
              {category.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  thumbWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  thumb: { width: 24, height: 24 },
  label: { fontSize: 13 },
});
