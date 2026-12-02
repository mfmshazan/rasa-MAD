/** Minimal meal shape returned by the category filter endpoint. */
export interface MealSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
}

/** A single ingredient + measure pair, flattened from TheMealDB's 20 columns. */
export interface Ingredient {
  name: string;
  measure: string;
}

/** Normalised, UI-friendly meal detail (built from TheMealDB's raw lookup payload). */
export interface MealDetail {
  id: string;
  name: string;
  thumbnail: string;
  category: string;
  area: string;
  instructions: string;
  ingredients: Ingredient[];
  youtubeUrl?: string;
  sourceUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  thumbnail: string;
  description: string;
}

/** Raw rows as they arrive from TheMealDB before normalisation. */
export interface RawMeal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strYoutube?: string;
  strSource?: string;
  [key: string]: string | undefined;
}

export interface RawCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}
