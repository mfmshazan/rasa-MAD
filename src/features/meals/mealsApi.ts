import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { mapCategory, mapMealDetail } from './mapMeal';
import {
  Category,
  MealDetail,
  MealSummary,
  RawCategory,
  RawMeal,
} from './types';

interface MealsResponse {
  meals: RawMeal[] | null;
}

interface CategoriesResponse {
  categories: RawCategory[];
}

interface FilterResponse {
  meals: MealSummary[] | null;
}

/**
 * RTK Query API for TheMealDB. RTK Query gives us caching, de-duplication and
 * loading/error flags for free — which is why we chose it over hand-rolled thunks
 * for the read-heavy browse/detail screens.
 */
export const mealsApi = createApi({
  reducerPath: 'mealsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://www.themealdb.com/api/json/v1/1/',
  }),
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => 'categories.php',
      transformResponse: (response: CategoriesResponse) =>
        (response.categories ?? []).map(mapCategory),
    }),
    getMealsByCategory: builder.query<MealSummary[], string>({
      query: (category) => `filter.php?c=${encodeURIComponent(category)}`,
      transformResponse: (response: FilterResponse) => response.meals ?? [],
    }),
    getMealById: builder.query<MealDetail | null, string>({
      query: (id) => `lookup.php?i=${encodeURIComponent(id)}`,
      transformResponse: (response: MealsResponse) =>
        response.meals && response.meals[0] ? mapMealDetail(response.meals[0]) : null,
    }),
    searchMeals: builder.query<MealSummary[], string>({
      query: (term) => `search.php?s=${encodeURIComponent(term)}`,
      transformResponse: (response: MealsResponse) =>
        (response.meals ?? []).map((meal) => ({
          idMeal: meal.idMeal,
          strMeal: meal.strMeal,
          strMealThumb: meal.strMealThumb,
        })),
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetMealsByCategoryQuery,
  useGetMealByIdQuery,
  useSearchMealsQuery,
} = mealsApi;
