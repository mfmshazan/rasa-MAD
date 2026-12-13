import React, { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';

import { ErrorView, EmptyView } from '@/components';
import { SearchBar } from '@/components/ui/SearchBar';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useTheme } from '@/theme/ThemeContext';
import { toggleFavourite } from '@/features/favourites/favouritesThunks';
import type { HomeStackScreenProps, AppTabParamList } from '@/navigation/types';
import { CategoryChips } from '../components/CategoryChips';
import { MealCard } from '../components/MealCard';
import {
  useGetCategoriesQuery,
  useGetMealsByCategoryQuery,
  useGetPopularMealsQuery,
  useSearchMealsQuery,
} from '../mealsApi';
import type { MealSummary } from '../types';

const DEFAULT_CATEGORY = ''; // '' = "All" (shows popular meals from multiple categories)
const MIN_SEARCH_LENGTH = 2;
const GRID_COLS = 2;
const SIDE_PAD = 20;
const GAP = 12;

// ---------------------------------------------------------------------------
// Skeleton card — 6 placeholder cards while the first query loads.
// ---------------------------------------------------------------------------
const SkeletonCard = () => {
  const { theme } = useTheme();
  const opacity = useMemo(() => new Animated.Value(0.4), []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    ).start();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeletonCard,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: 20,
          borderWidth: theme.scheme === 'dark' ? StyleSheet.hairlineWidth : 0,
          borderColor: theme.colors.border,
          opacity,
        },
      ]}
    >
      <View
        style={[styles.skeletonImage, { backgroundColor: theme.colors.border }]}
      />
      <View style={styles.skeletonBody}>
        <View
          style={[styles.skeletonLine, { backgroundColor: theme.colors.border, width: '80%' }]}
        />
        <View
          style={[styles.skeletonLine, { backgroundColor: theme.colors.border, width: '55%', marginTop: 6 }]}
        />
      </View>
    </Animated.View>
  );
};

const SkeletonGrid = () => {
  const skeletons = Array.from({ length: 6 }, (_, i) => i);
  return (
    <View style={styles.skeletonGrid}>
      {skeletons.map((_, i) => (
        <View key={i} style={styles.cell}>
          <SkeletonCard />
        </View>
      ))}
    </View>
  );
};

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------
export const HomeScreen = ({ navigation }: HomeStackScreenProps<'Home'>) => {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const tabNav = useNavigation<BottomTabNavigationProp<AppTabParamList>>();

  const user = useAppSelector((state) => state.auth.user);
  const favouriteMap = useAppSelector((state) => state.favourites.items);

  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [search, setSearch] = useState('');

  const debouncedSearch = useDebouncedValue(search.trim(), 400);
  const isSearching = debouncedSearch.length >= MIN_SEARCH_LENGTH;
  const isAll = category === '';

  const categoriesQuery = useGetCategoriesQuery();
  const popularQuery = useGetPopularMealsQuery(undefined, { skip: isSearching || !isAll });
  const categoryQuery = useGetMealsByCategoryQuery(category, { skip: isSearching || isAll });
  const searchQuery = useSearchMealsQuery(debouncedSearch, { skip: !isSearching });

  const activeQuery = isSearching ? searchQuery : isAll ? popularQuery : categoryQuery;
  const meals: MealSummary[] = activeQuery.data ?? [];

  const firstName = user?.firstName ?? 'there';
  const avatarInitial = firstName.charAt(0).toUpperCase();

  const handleFavouriteToggle = (meal: MealSummary) => {
    dispatch(toggleFavourite({ id: meal.idMeal, name: meal.strMeal, thumbnail: meal.strMealThumb }));
  };

  // -------------------------------------------------------------------------
  // List content
  // -------------------------------------------------------------------------
  const renderContent = () => {
    if (activeQuery.isLoading) {
      return <SkeletonGrid />;
    }
    if (activeQuery.isError) {
      return (
        <ErrorView
          subtitle="We couldn't load recipes right now."
          onRetry={() => activeQuery.refetch()}
        />
      );
    }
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
        numColumns={GRID_COLS}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshing={activeQuery.isFetching && !activeQuery.isLoading}
        onRefresh={() => activeQuery.refetch()}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <MealCard
              meal={item}
              isFavourite={Boolean(favouriteMap[item.idMeal])}
              onPress={() => navigation.navigate('Details', { mealId: item.idMeal })}
              onFavouritePress={() => handleFavouriteToggle(item)}
            />
          </View>
        )}
      />
    );
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text
            style={[
              styles.greeting,
              { fontFamily: theme.fonts.regular, color: theme.colors.textMuted },
            ]}
          >
            Hi, {firstName} 👋
          </Text>
          <Text
            style={[
              styles.headline,
              { fontFamily: theme.fonts.bold, color: theme.colors.text },
            ]}
          >
            What are we cooking{'\n'}today?
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => tabNav.navigate('Settings')}
          style={[
            styles.avatar,
            { backgroundColor: theme.colors.primary },
          ]}
        >
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.avatarImage} contentFit="cover" />
          ) : (
            <Text style={[styles.avatarText, { fontFamily: theme.fonts.bold }]}>
              {avatarInitial}
            </Text>
          )}
        </Pressable>
      </View>

      {/* ── Search ── */}
      <View style={styles.searchRow}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search recipes…"
        />
      </View>

      {/* ── Category chips ── */}
      {!isSearching && categoriesQuery.data && categoriesQuery.data.length > 0 ? (
        <View style={styles.chipsRow}>
          <CategoryChips
            categories={categoriesQuery.data}
            selected={category}
            onSelect={setCategory}
          />
        </View>
      ) : null}

      {/* ── Section heading ── */}
      {!activeQuery.isLoading && meals.length > 0 ? (
        <View style={styles.sectionRow}>
          <Text
            style={[
              styles.sectionTitle,
              { fontFamily: theme.fonts.bold, color: theme.colors.text },
            ]}
          >
            {isSearching ? 'Search results' : isAll ? 'All recipes' : category}
          </Text>
          <Text
            style={[
              styles.sectionCount,
              { fontFamily: theme.fonts.regular, color: theme.colors.textMuted },
            ]}
          >
            {meals.length}
          </Text>
        </View>
      ) : null}

      {/* ── Content ── */}
      <View style={styles.flex}>{renderContent()}</View>
    </View>
  );
};

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: SIDE_PAD,
    paddingTop: 20,
    paddingBottom: 12,
  },
  headerText: { flex: 1, paddingRight: 12 },
  greeting: { fontSize: 14, lineHeight: 20 },
  headline: { fontSize: 26, lineHeight: 32, marginTop: 2 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    overflow: 'hidden',
  },
  avatarText: { fontSize: 16, color: '#FFFFFF' },
  avatarImage: { width: 40, height: 40, borderRadius: 20 },

  // Search
  searchRow: {
    paddingHorizontal: SIDE_PAD,
    marginBottom: 16,
  },

  // Chips
  chipsRow: {
    paddingLeft: SIDE_PAD,
    marginBottom: 16,
  },

  // Section heading
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: SIDE_PAD,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 18 },
  sectionCount: { fontSize: 14 },

  // Grid
  listContent: {
    paddingHorizontal: SIDE_PAD - GAP / 2,
    paddingBottom: 100,
  },
  cell: {
    flex: 1,
    padding: GAP / 2,
  },

  // Skeleton
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SIDE_PAD - GAP / 2,
  },
  skeletonCard: { overflow: 'hidden' },
  skeletonImage: { width: '100%', aspectRatio: 1 },
  skeletonBody: { padding: 10 },
  skeletonLine: { height: 12, borderRadius: 6 },
});
