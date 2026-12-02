import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import type { Category } from '../types';

interface CategoryChipsProps {
  categories: Category[];
  selected: string;
  onSelect: (category: string) => void;
}

export const CategoryChips = ({ categories, selected, onSelect }: CategoryChipsProps) => {
  const { theme } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {categories.map((category) => {
        const isActive = category.name === selected;
        return (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(category.name)}
            style={[
              styles.chip,
              {
                backgroundColor: isActive ? theme.colors.primary : theme.colors.surfaceAlt,
                borderRadius: theme.radii.pill,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.caption,
                {
                  color: isActive ? theme.colors.primaryText : theme.colors.text,
                  fontWeight: '600',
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
  row: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
