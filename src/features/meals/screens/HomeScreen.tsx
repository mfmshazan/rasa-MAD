import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { EmptyView, ErrorView, Input, LoadingView, Screen } from '@/components';
import { useAppSelector } from '@/app/hooks';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useTheme } from '@/theme/ThemeContext';
import type { HomeStackScreenProps } from '@/navigation/types';
import { CategoryChips } from '../components/CategoryChips';
import { MealCard } from '../components/MealCard';
import {
  useGetCategoriesQuery,
  useGetMealsByCategoryQuery,
  useSearchMealsQuery,
} from '../mealsApi';
import type { MealSummary } from '../types';

const DEFAULT_CATEGORY = 'Beef';
const MIN_SEARCH_LENGTH = 2;

export const HomeScreen = ({ navigation }: HomeStackScreenProps<'Home'>) => {
  const { theme } = useTheme();
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [search, setSearch] = useState('');
  const favouriteMap = useAppSelector((state) => state.favourites.items);

  const debouncedSearch = useDebouncedValue(search.trim(), 400);
  const isSearching = debouncedSearch.length >= MIN_SEARCH_LENGTH;

  const categoriesQuery = useGetCategoriesQuery();
  const categoryQuery = useGetMealsByCategoryQuery(category, { skip: isSearching });
  const searchQuery = useSearchMealsQuery(debouncedSearch, { skip: !isSearching });

  // Pick whichever query is driving the current view (search vs browse-by-category).
  const activeQuery = isSearching ? searchQuery : categoryQuery;

  const renderMeals = () => {
    if (activeQuery.isLoading) {
      return <LoadingView message={isSearching ? 'Searching…' : 'Fetching recipes…'} />;
    }
    if (activeQuery.isError) {
      return (
        <ErrorView
          subtitle="We couldn't load recipes right now."
          onRetry={() => activeQuery.refetch()}
        />
      );
    }
    const meals: MealSummary[] = activeQuery.data ?? [];
    if (meals.length === 0) {
      return isSearching ? (
        <EmptyView
          icon="search"
          title="No matches"
          subtitle={`Nothing found for "${debouncedSearch}".`}
        />
      ) : (
        <EmptyView title="No recipes" subtitle={`Nothing found in ${category}.`} />
      );
    }
    return (
      <FlashList
        data={meals}
        keyExtractor={(item) => item.idMeal}
        numColumns={2}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={activeQuery.isFetching}
        onRefresh={() => activeQuery.refetch()}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <MealCard
              meal={item}
              isFavourite={Boolean(favouriteMap[item.idMeal])}
              onPress={() => navigation.navigate('Details', { mealId: item.idMeal })}
            />
          </View>
        )}
      />
    );
  };

  return (
    <Screen edges={['top']}>
      <Text style={[theme.typography.h1, { color: theme.colors.text }]}>Browse</Text>

      <View style={styles.search}>
        <Input
          placeholder="Search recipes…"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search recipes"
        />
      </View>

      {!isSearching && categoriesQuery.data ? (
        <View style={styles.chips}>
          <CategoryChips
            categories={categoriesQuery.data}
            selected={category}
            onSelect={setCategory}
          />
        </View>
      ) : null}

      <View style={styles.flex}>{renderMeals()}</View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: {
    marginTop: 12,
  },
  chips: {
    marginVertical: 12,
  },
  list: {
    paddingTop: 12,
    paddingBottom: 16,
  },
  cell: {
    flex: 1,
    paddingHorizontal: 6,
    paddingBottom: 12,
  },
});
