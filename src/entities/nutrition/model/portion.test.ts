import { describe, expect, it } from 'vitest';
import {
  fromPortion,
  portionUnits,
  toPortion,
} from '@/entities/nutrition/model/portion';

describe('portions', () => {
  it('offers ounces and fluid ounces to pound users', () => {
    expect(portionUnits('lb')).toEqual(['oz', 'fl_oz', 'pcs', 'serving']);
    expect(portionUnits('kg')).toEqual(['g', 'ml', 'pcs', 'serving']);
  });

  it('shows grams and millilitres in imperial units for pound users', () => {
    expect(toPortion(100, 'g', 'lb')).toEqual({ amount: 3.5, unit: 'oz' });
    expect(toPortion(250, 'ml', 'lb')).toEqual({ amount: 8.5, unit: 'fl_oz' });
    expect(toPortion(2, 'pcs', 'lb')).toEqual({ amount: 2, unit: 'pcs' });
    expect(toPortion(100, 'g', 'kg')).toEqual({ amount: 100, unit: 'g' });
  });

  it('stores imperial portions in grams and millilitres', () => {
    expect(fromPortion({ amount: 4, unit: 'oz' })).toEqual({
      amount: 113.4,
      unit: 'g',
    });
    expect(fromPortion({ amount: 8, unit: 'fl_oz' })).toEqual({
      amount: 236.6,
      unit: 'ml',
    });
    expect(fromPortion({ amount: 1.25, unit: 'serving' })).toEqual({
      amount: 1.3,
      unit: 'serving',
    });
  });
});
