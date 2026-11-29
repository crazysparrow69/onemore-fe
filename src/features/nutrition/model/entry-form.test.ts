import { describe, expect, it } from 'vitest';
import {
  entryFormSchema,
  foodValues,
  newEntryValues,
  type EntryFormValues,
} from '@/features/nutrition/model/entry-form';

const rice = {
  name: 'Rice',
  amount: 150,
  unit: 'g' as const,
  caloriesKcal: 195,
  proteinG: 4,
  fatG: null,
  carbsG: 42.3,
};

function values(overrides: Partial<EntryFormValues>): EntryFormValues {
  return { ...newEntryValues('Rice', 'lunch', 'kg'), ...overrides };
}

describe('entryFormSchema', () => {
  it('turns the form text into an entry with optional portion and macros', () => {
    expect(
      entryFormSchema.parse(
        values({ name: ' Rice ', calories: '195', protein: '4,04' }),
      ),
    ).toEqual({
      name: 'Rice',
      meal: 'lunch',
      amount: null,
      unit: null,
      caloriesKcal: 195,
      proteinG: 4,
      fatG: null,
      carbsG: null,
    });
  });

  it('stores ounces as grams', () => {
    const parsed = entryFormSchema.parse(
      values({ calories: '100', amount: '4', unit: 'oz' }),
    );

    expect(parsed).toMatchObject({ amount: 113.4, unit: 'g' });
  });

  it('rejects a missing name, fractional calories and a zero portion', () => {
    const result = entryFormSchema.safeParse(
      values({ name: ' ', calories: '1.5', amount: '0' }),
    );

    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      'validation.foodName',
      'validation.foodAmount',
      'validation.foodCalories',
    ]);
  });
});

describe('foodValues', () => {
  it('fills the form from a food in the user units', () => {
    expect(foodValues(rice, 'dinner', 'lb')).toEqual({
      name: 'Rice',
      meal: 'dinner',
      amount: '5.3',
      unit: 'oz',
      calories: '195',
      protein: '4',
      fat: '',
      carbs: '42.3',
    });
  });
});
