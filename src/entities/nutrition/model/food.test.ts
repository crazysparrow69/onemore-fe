import { describe, expect, it } from 'vitest';
import {
  baseAmountOf,
  portionOfFood,
  type Food,
} from '@/entities/nutrition/model/food';

const food: Food = {
  id: 'food-1',
  kind: 'user',
  catalogFoodId: null,
  name: 'Oatmeal',
  unit: 'g',
  base: { caloriesKcal: 350, proteinG: 12, fatG: 7, carbsG: 60 },
  note: null,
  usualAmount: null,
  recentAmounts: [],
  useCount: 0,
  lastUsedAt: '2026-12-01T10:00:00.000Z',
};

describe('baseAmountOf', () => {
  it('is 100 for g and ml and 1 for pieces and servings', () => {
    expect(baseAmountOf('g')).toBe(100);
    expect(baseAmountOf('ml')).toBe(100);
    expect(baseAmountOf('pcs')).toBe(1);
    expect(baseAmountOf('serving')).toBe(1);
  });
});

describe('portionOfFood', () => {
  it('is the usual portion, or the base amount when there is none', () => {
    expect(portionOfFood(food)).toBe(100);
    expect(portionOfFood({ ...food, usualAmount: 180 })).toBe(180);
    expect(portionOfFood({ ...food, unit: 'pcs' })).toBe(1);
  });
});
