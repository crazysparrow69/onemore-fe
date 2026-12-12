import { describe, expect, it } from 'vitest';
import {
  amountChips,
  portionFormSchema,
  portionValues,
} from '@/features/nutrition/model/portion-form';

describe('portionFormSchema', () => {
  it('turns the text into an amount in grams', () => {
    expect(
      portionFormSchema('g').parse({ amount: ' 140,5 ', meal: 'lunch' }),
    ).toEqual({ amount: 140.5, meal: 'lunch' });
  });

  it('converts ounces to grams for pound users', () => {
    expect(
      portionFormSchema('oz').parse({ amount: '2', meal: 'snack' }),
    ).toEqual({ amount: 56.7, meal: 'snack' });
  });

  it('rejects an empty, zero, tiny or too big amount', () => {
    for (const amount of ['', '0', 'abc', '0.04', '100000']) {
      expect(
        portionFormSchema('g').safeParse({ amount, meal: 'lunch' }).success,
      ).toBe(false);
    }
  });
});

describe('portionValues', () => {
  it('shows the amount in the units of the user', () => {
    expect(portionValues(180, 'g', 'lunch', 'kg')).toEqual({
      amount: '180',
      meal: 'lunch',
    });
    expect(portionValues(100, 'g', 'lunch', 'lb')).toEqual({
      amount: '3.5',
      meal: 'lunch',
    });
  });
});

describe('amountChips', () => {
  it('puts the usual portion first and keeps up to three distinct amounts', () => {
    expect(amountChips(180, [250, 140, 180, 180, 90])).toEqual([
      { amount: 180, usual: true },
      { amount: 250, usual: false },
      { amount: 140, usual: false },
    ]);
  });

  it('has no usual chip when there is no usual portion', () => {
    expect(amountChips(null, [])).toEqual([]);
    expect(amountChips(null, [120, 120])).toEqual([
      { amount: 120, usual: false },
    ]);
  });
});
