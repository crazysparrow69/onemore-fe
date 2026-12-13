import { describe, expect, it } from 'vitest';
import type { FoodEntry } from '@/entities/nutrition/model/diary';
import type { Food } from '@/entities/nutrition/model/food';
import {
  entrySource,
  foodSource,
  totalsOf,
} from '@/entities/nutrition/model/portion-totals';

const chicken: Food = {
  id: 'food-1',
  kind: 'user',
  catalogFoodId: null,
  name: 'Chicken',
  unit: 'g',
  base: { caloriesKcal: 166.67, proteinG: 16.67, fatG: null, carbsG: 6.94 },
  note: null,
  usualAmount: 180,
  recentAmounts: [180],
  useCount: 1,
  lastUsedAt: '2026-12-01T10:00:00.000Z',
};

const egg: Food = {
  ...chicken,
  id: 'food-2',
  name: 'Egg',
  unit: 'pcs',
  base: { caloriesKcal: 70, proteinG: 6, fatG: 5, carbsG: 0.5 },
};

const entry: FoodEntry = {
  id: 'entry-1',
  localDate: '2026-12-01',
  meal: 'lunch',
  name: 'Chicken',
  foodId: 'food-1',
  catalogFoodId: null,
  amount: 180,
  unit: 'g',
  caloriesKcal: 300,
  proteinG: 30,
  fatG: null,
  carbsG: 12.5,
  createdAt: '2026-12-01T10:00:00.000Z',
};

describe('totalsOf', () => {
  it('computes whole calories and macros to a tenth for a food amount', () => {
    expect(totalsOf(foodSource(chicken), 180)).toEqual({
      caloriesKcal: 300,
      proteinG: 30,
      fatG: null,
      carbsG: 12.5,
    });
  });

  it('works per piece', () => {
    expect(totalsOf(foodSource(egg), 3)).toEqual({
      caloriesKcal: 210,
      proteinG: 18,
      fatG: 15,
      carbsG: 1.5,
    });
    expect(totalsOf(foodSource(egg), 0.5).caloriesKcal).toBe(35);
  });

  it('scales an entry from its own values', () => {
    expect(totalsOf(entrySource(entry), 200)).toEqual({
      caloriesKcal: 333,
      proteinG: 33.3,
      fatG: null,
      carbsG: 13.9,
    });
    expect(totalsOf(entrySource(entry), 180)).toEqual({
      caloriesKcal: 300,
      proteinG: 30,
      fatG: null,
      carbsG: 12.5,
    });
  });

  it('keeps the food and the unit of the source', () => {
    expect(entrySource(entry)).toMatchObject({
      foodId: 'food-1',
      unit: 'g',
      amount: 180,
    });
    expect(foodSource(chicken)).toMatchObject({ amount: 100, unit: 'g' });
  });
});
