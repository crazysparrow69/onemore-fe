import { describe, expect, it } from 'vitest';
import type { Food } from '@/entities/nutrition';
import {
  editFoodValues,
  followedByUnit,
  foodFormSchema,
  newFoodValues,
  type FoodFormValues,
} from '@/features/nutrition/model/food-form';

function values(overrides: Partial<FoodFormValues>): FoodFormValues {
  return { ...newFoodValues('Chicken', 'lunch', 'kg'), ...overrides };
}

const chicken: Food = {
  id: 'food-1',
  kind: 'user',
  catalogFoodId: null,
  name: 'Chicken',
  unit: 'g',
  base: { caloriesKcal: 166.67, proteinG: 16.67, fatG: null, carbsG: 6.94 },
  note: 'Bake 40 min',
  usualAmount: 180,
  recentAmounts: [180],
  useCount: 1,
  lastUsedAt: '2026-12-01T10:00:00.000Z',
};

describe('foodFormSchema', () => {
  it('turns the form into a food per the given amount and a first portion', () => {
    expect(
      foodFormSchema.parse(
        values({
          name: ' Chicken ',
          per: '180',
          calories: '300',
          protein: '30,04',
          note: '  Bake 40 min ',
          amount: '180',
        }),
      ),
    ).toEqual({
      food: {
        name: 'Chicken',
        unit: 'g',
        perAmount: 180,
        caloriesKcal: 300,
        proteinG: 30,
        fatG: null,
        carbsG: null,
        note: 'Bake 40 min',
      },
      amount: 180,
      meal: 'lunch',
    });
  });

  it('takes calories with a decimal part and an empty note as no note', () => {
    const result = foodFormSchema.parse(values({ calories: '166,7' }));

    expect(result.food.caloriesKcal).toBe(166.7);
    expect(result.food.note).toBeNull();
  });

  it('converts ounces for pound users', () => {
    const result = foodFormSchema.parse(
      values({ unit: 'oz', per: '1', amount: '2', calories: '50' }),
    );

    expect(result.food).toMatchObject({ unit: 'g', perAmount: 28.3 });
    expect(result.amount).toBe(56.7);
  });

  it('rejects a bad name, calories, macro, amount, per amount and a long note', () => {
    for (const bad of [
      { name: ' ' },
      { calories: '' },
      { calories: '10001' },
      { protein: '1001' },
      { amount: '0' },
      { per: '' },
      { note: 'я'.repeat(2001) },
    ]) {
      expect(
        foodFormSchema.safeParse(values({ calories: '10', ...bad })).success,
      ).toBe(false);
    }
  });
});

describe('editFoodValues', () => {
  it('shows the food per its base amount with one decimal', () => {
    expect(editFoodValues(chicken, 'lunch', 'kg')).toMatchObject({
      name: 'Chicken',
      unit: 'g',
      per: '100',
      calories: '166.7',
      protein: '16.7',
      fat: '',
      carbs: '6.9',
      note: 'Bake 40 min',
      amount: '100',
    });
  });

  it('shows the base amount in ounces for pound users', () => {
    expect(editFoodValues(chicken, 'lunch', 'lb')).toMatchObject({
      unit: 'oz',
      per: '3.5',
    });
  });
});

describe('followedByUnit', () => {
  it('moves the default amount with the unit but keeps a typed one', () => {
    expect(followedByUnit('100', 'g', 'pcs')).toBe('1');
    expect(followedByUnit('1', 'pcs', 'ml')).toBe('100');
    expect(followedByUnit('180', 'g', 'pcs')).toBe('180');
  });
});
