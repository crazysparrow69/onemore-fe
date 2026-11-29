import { describe, expect, it } from 'vitest';
import { mealAt } from '@/entities/nutrition/model/meal';
import {
  caloriesFromMacros,
  scaleNutrients,
} from '@/entities/nutrition/model/nutrients';

describe('scaleNutrients', () => {
  it('scales calories to whole numbers and macros to a tenth', () => {
    expect(
      scaleNutrients(
        { caloriesKcal: 130, proteinG: 2.7, fatG: null, carbsG: 28.2 },
        1.5,
      ),
    ).toEqual({ caloriesKcal: 195, proteinG: 4.1, fatG: null, carbsG: 42.3 });
  });
});

describe('caloriesFromMacros', () => {
  it('counts 4, 9 and 4 kcal per gram', () => {
    expect(caloriesFromMacros({ proteinG: 20, fatG: 10, carbsG: 30 })).toBe(
      290,
    );
  });

  it('needs all three macros', () => {
    expect(
      caloriesFromMacros({ proteinG: 20, fatG: null, carbsG: 30 }),
    ).toBeNull();
  });
});

describe('mealAt', () => {
  it('picks the meal by the local hour', () => {
    expect([3, 4, 10, 11, 15, 16, 20, 21].map(mealAt)).toEqual([
      'snack',
      'breakfast',
      'breakfast',
      'lunch',
      'lunch',
      'dinner',
      'dinner',
      'snack',
    ]);
  });
});
