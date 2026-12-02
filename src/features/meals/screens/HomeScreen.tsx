import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { EmptyView, ErrorView, LoadingView, Screen } from '@/components';
import { useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import type { HomeStackScreenProps } from '@/navigation/types';
import { CategoryChips } from '../components/CategoryChips';
import { MealCard } from '../components/MealCard';
import { useGetCategoriesQuery, useGetMealsByCategoryQuery } from '../mealsApi';

const DEFAULT_CATEGORY = 'Beef';

export const HomeScreen = ({ navigation }: HomeStackScreenProps<'Home'>) => {
  const { theme } = useTheme();
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const favouriteMap = useAppSelector((state) => state.favourites.items);

  const categoriesQuery = useGetCategoriesQuery();
  const mealsQuery = useGetMealsByCategoryQuery(category);

  const renderMeals = () => {
    if (mealsQuery.isLoading) {
      return <LoadingView message="Fetching recipes…" />;
    }
    if (mealsQuery.isError) {
      return (
        <ErrorView
          subtitle="We couldn't load recipes right now."
          onRetry={() => mealsQuery.refetch()}
        />
      );
    }
    const meals = mealsQuery.data ?? [];
    if (meals.length === 0) {
      return <EmptyView title="No recipes" subtitle={`Nothing found in ${category}.`} />;
    }
    return (
      <FlatList
        data={meals}
        keyExtractor={(item) => item.idMeal}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={mealsQuery.isFetching}
        onRefresh={() => mealsQuery.refetch()}
        renderItem={({ item }) => (
          <MealCard
            meal={item}
            isFavourite={Boolean(favouriteMap[item.idMeal])}
            onPress={() => navigation.navigate('Details', { mealId: item.idMeal })}
          />
        )}
      />
    );
  };

  return (
    <Screen edges={['top']}>
      <Text style={[theme.typography.h1, { color: theme.colors.text }]}>Browse</Text>
      <View style={styles.chips}>
        {categoriesQuery.data ? (
          <CategoryChips
            categories={categoriesQuery.data}
            selected={category}
            onSelect={setCategory}
          />
        ) : null}
      </View>
      <View style={styles.flex}>{renderMeals()}</View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chips: {
    marginVertical: 12,
  },
  list: {
    gap: 12,
    paddingBottom: 16,
  },
  column: {
    gap: 12,
  },
});
