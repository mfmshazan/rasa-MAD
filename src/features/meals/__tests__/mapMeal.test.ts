import { extractIngredients, mapMealDetail } from '../mapMeal';
import type { RawMeal } from '../types';

const rawMeal: RawMeal = {
  idMeal: '52772',
  strMeal: 'Teriyaki Chicken Casserole',
  strMealThumb: 'https://img/teriyaki.jpg',
  strCategory: 'Chicken',
  strArea: 'Japanese',
  strInstructions: '  Preheat oven to 350.  ',
  strYoutube: 'https://youtu.be/abc',
  strSource: '',
  strIngredient1: 'Soy Sauce',
  strMeasure1: '3/4 cup',
  strIngredient2: 'Water',
  strMeasure2: '1/2 cup',
  strIngredient3: '  ',
  strMeasure3: '1 tbs',
  strIngredient4: '',
  strMeasure4: '',
};

describe('extractIngredients', () => {
  it('flattens only the populated ingredient columns', () => {
    const ingredients = extractIngredients(rawMeal);
    expect(ingredients).toHaveLength(2);
    expect(ingredients[0]).toEqual({ name: 'Soy Sauce', measure: '3/4 cup' });
  });

  it('skips blank/whitespace ingredient names', () => {
    const ingredients = extractIngredients(rawMeal);
    expect(ingredients.some((i) => i.name.trim() === '')).toBe(false);
  });
});

describe('mapMealDetail', () => {
  it('normalises the raw payload into a UI-friendly shape', () => {
    const detail = mapMealDetail(rawMeal);
    expect(detail.id).toBe('52772');
    expect(detail.name).toBe('Teriyaki Chicken Casserole');
    expect(detail.instructions).toBe('Preheat oven to 350.');
    expect(detail.ingredients).toHaveLength(2);
  });

  it('treats empty source/youtube strings as undefined', () => {
    const detail = mapMealDetail(rawMeal);
    expect(detail.sourceUrl).toBeUndefined();
    expect(detail.youtubeUrl).toBe('https://youtu.be/abc');
  });
});
