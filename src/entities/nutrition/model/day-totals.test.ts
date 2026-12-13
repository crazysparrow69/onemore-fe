import { describe, expect, it } from 'vitest';
import type { Day, FoodEntry } from '@/entities/nutrition/model/diary';
import {
  sumTotals,
  withEntry,
  withoutEntry,
} from '@/entities/nutrition/model/day-totals';

function entry(id: string, overrides: Partial<FoodEntry> = {}): FoodEntry {
  return {
    id,
    localDate: '2026-11-28',
    meal: 'lunch',
    name: 'Rice',
    amount: 150,
    unit: 'g',
    caloriesKcal: 200,
    proteinG: 4.1,
    fatG: 0.4,
    carbsG: 44.2,
    foodId: null,
    catalogFoodId: null,
    createdAt: '2026-11-28T12:00:00.000Z',
    ...overrides,
  };
}

const target = { caloriesKcal: 2000, proteinG: 120, fatG: 60, carbsG: 240 };

const empty: Day = {
  date: '2026-11-28',
  entries: [],
  totals: { caloriesKcal: 0, proteinG: 0, fatG: 0, carbsG: 0 },
  target,
  remaining: target,
};

describe('sumTotals', () => {
  it('counts a missing macro as zero and rounds grams to a tenth', () => {
    expect(
      sumTotals([
        entry('a', { proteinG: 0.1, fatG: null }),
        entry('b', { proteinG: 0.2, fatG: 1, carbsG: null }),
      ]),
    ).toEqual({ caloriesKcal: 400, proteinG: 0.3, fatG: 1, carbsG: 44.2 });
  });
});

describe('withEntry and withoutEntry', () => {
  it('appends a new entry and recounts what is left', () => {
    const day = withEntry(withEntry(empty, entry('a')), entry('b'));

    expect(day.entries.map((item) => item.id)).toEqual(['a', 'b']);
    expect(day.totals.caloriesKcal).toBe(400);
    expect(day.remaining?.caloriesKcal).toBe(1600);
  });

  it('replaces an entry with the same id in place', () => {
    const day = withEntry(
      withEntry(withEntry(empty, entry('a')), entry('b')),
      entry('a', { caloriesKcal: 500 }),
    );

    expect(day.entries.map((item) => item.id)).toEqual(['a', 'b']);
    expect(day.totals.caloriesKcal).toBe(700);
  });

  it('removes an entry and leaves remaining empty without a target', () => {
    const day = withoutEntry(
      { ...withEntry(empty, entry('a')), target: null, remaining: null },
      'a',
    );

    expect(day.entries).toEqual([]);
    expect(day.totals.caloriesKcal).toBe(0);
    expect(day.remaining).toBeNull();
  });
});
