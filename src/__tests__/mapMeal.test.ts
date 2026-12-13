import { extractIngredients, mapMealDetail } from '@/features/meals/mapMeal';
import type { RawMeal } from '@/features/meals/types';

// Minimal RawMeal stub — only fields used by the functions under test.
const baseRaw: RawMeal = {
  idMeal: '52772',
  strMeal: 'Teriyaki Chicken Casserole',
  strMealThumb: 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg',
  strCategory: 'Chicken',
  strArea: 'Japanese',
  strInstructions: 'Preheat oven to 350°.\r\nMix ingredients.',
  strYoutube: 'https://www.youtube.com/watch?v=4aZr5hZXP_s',
  strSource: '',
  strIngredient1: 'soy sauce',
  strMeasure1: '3/4 cup',
  strIngredient2: 'water',
  strMeasure2: '1/2 cup',
  strIngredient3: '',   // blank — should be dropped
  strMeasure3: '',
};

// ─── extractIngredients ───────────────────────────────────────────────────────

describe('extractIngredients', () => {
  it('returns only non-blank ingredients', () => {
    const result = extractIngredients(baseRaw);
    expect(result).toHaveLength(2);
  });

  it('maps name and measure correctly', () => {
    const result = extractIngredients(baseRaw);
    expect(result[0]).toEqual({ name: 'soy sauce', measure: '3/4 cup' });
    expect(result[1]).toEqual({ name: 'water', measure: '1/2 cup' });
  });

  it('returns an empty array when all ingredient slots are blank', () => {
    const empty: RawMeal = { ...baseRaw };
    for (let i = 1; i <= 20; i++) {
      (empty as any)[`strIngredient${i}`] = '';
    }
    expect(extractIngredients(empty)).toHaveLength(0);
  });
});

// ─── mapMealDetail ────────────────────────────────────────────────────────────

describe('mapMealDetail', () => {
  it('maps id, name, thumbnail, category and area', () => {
    const detail = mapMealDetail(baseRaw);
    expect(detail.id).toBe('52772');
    expect(detail.name).toBe('Teriyaki Chicken Casserole');
    expect(detail.thumbnail).toBe(baseRaw.strMealThumb);
    expect(detail.category).toBe('Chicken');
    expect(detail.area).toBe('Japanese');
  });

  it('trims whitespace from instructions', () => {
    const detail = mapMealDetail({ ...baseRaw, strInstructions: '  Step 1.  ' });
    expect(detail.instructions).toBe('Step 1.');
  });

  it('sets youtubeUrl when present', () => {
    const detail = mapMealDetail(baseRaw);
    expect(detail.youtubeUrl).toBe('https://www.youtube.com/watch?v=4aZr5hZXP_s');
  });

  it('sets sourceUrl to undefined when strSource is empty', () => {
    const detail = mapMealDetail(baseRaw);
    expect(detail.sourceUrl).toBeUndefined();
  });

  it('includes the parsed ingredients list', () => {
    const detail = mapMealDetail(baseRaw);
    expect(detail.ingredients).toHaveLength(2);
  });
});
