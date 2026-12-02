import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, EmptyView, ErrorView, Icon, LoadingView, Screen } from '@/components';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import type { HomeStackScreenProps } from '@/navigation/types';
import { toggleFavourite } from '@/features/favourites/favouritesSlice';
import { selectIsFavourite } from '@/features/favourites/selectors';
import { NoteEditor } from '@/features/favourites/components/NoteEditor';
import { useGetMealByIdQuery } from '../mealsApi';

export const DetailsScreen = ({ route }: HomeStackScreenProps<'Details'>) => {
  const { mealId } = route.params;
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(selectIsFavourite(mealId));

  const { data: meal, isLoading, isError, refetch } = useGetMealByIdQuery(mealId);

  if (isLoading) {
    return (
      <Screen>
        <LoadingView message="Loading recipe…" />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen>
        <ErrorView subtitle="We couldn't load this recipe." onRetry={() => refetch()} />
      </Screen>
    );
  }

  if (!meal) {
    return (
      <Screen>
        <EmptyView title="Recipe not found" icon="help-circle" />
      </Screen>
    );
  }

  const onToggleFavourite = () => {
    dispatch(
      toggleFavourite({ id: meal.id, name: meal.name, thumbnail: meal.thumbnail }),
    );
  };

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Image source={{ uri: meal.thumbnail }} style={styles.hero} />

        <View style={styles.section}>
          <Text style={[theme.typography.h1, { color: theme.colors.text }]}>{meal.name}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Icon name="tag" size={14} color={theme.colors.textMuted} />
              <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
                {meal.category}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Icon name="map-pin" size={14} color={theme.colors.textMuted} />
              <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
                {meal.area}
              </Text>
            </View>
          </View>

          <Button
            title={isFavourite ? 'Saved to favourites' : 'Add to favourites'}
            icon={isFavourite ? 'heart' : 'plus'}
            variant={isFavourite ? 'danger' : 'primary'}
            onPress={onToggleFavourite}
          />
        </View>

        {isFavourite ? (
          <View style={styles.section}>
            <NoteEditor mealId={mealId} />
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
              Save this recipe to add your own note and photo.
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Ingredients</Text>
          {meal.ingredients.map((ingredient, index) => (
            <View key={`${ingredient.name}-${index}`} style={styles.ingredientRow}>
              <Icon name="circle" size={6} color={theme.colors.primary} />
              <Text style={[theme.typography.body, { color: theme.colors.text }]}>
                {ingredient.measure ? `${ingredient.measure} ` : ''}
                {ingredient.name}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Instructions</Text>
          <Text style={[theme.typography.body, { color: theme.colors.text }]}>
            {meal.instructions}
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 32,
  },
  hero: {
    width: '100%',
    height: 240,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
