import { Ingredient, MealDetail, RawCategory, RawMeal, Category } from './types';

/**
 * TheMealDB returns ingredients as 20 flat columns (strIngredient1..20 / strMeasure1..20).
 * This flattens them into a clean array, dropping blanks. Kept pure so it is easy to unit test.
 */
export const extractIngredients = (raw: RawMeal): Ingredient[] => {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= 20; i += 1) {
    const name = raw[`strIngredient${i}`]?.trim();
    const measure = raw[`strMeasure${i}`]?.trim() ?? '';
    if (name) {
      ingredients.push({ name, measure });
    }
  }
  return ingredients;
};

export const mapMealDetail = (raw: RawMeal): MealDetail => ({
  id: raw.idMeal,
  name: raw.strMeal,
  thumbnail: raw.strMealThumb,
  category: raw.strCategory,
  area: raw.strArea,
  instructions: raw.strInstructions?.trim() ?? '',
  ingredients: extractIngredients(raw),
  youtubeUrl: raw.strYoutube?.trim() || undefined,
  sourceUrl: raw.strSource?.trim() || undefined,
});

export const mapCategory = (raw: RawCategory): Category => ({
  id: raw.idCategory,
  name: raw.strCategory,
  thumbnail: raw.strCategoryThumb,
  description: raw.strCategoryDescription,
});
