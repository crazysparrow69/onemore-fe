import type { AmountUnit } from '@/entities/nutrition/model/diary';
import type { Units } from '@/entities/user';

export const PORTION_UNITS = [
  'g',
  'oz',
  'ml',
  'fl_oz',
  'pcs',
  'serving',
] as const;
export type PortionUnit = (typeof PORTION_UNITS)[number];

export interface Portion {
  amount: number;
  unit: PortionUnit;
}

const GRAMS_PER_OZ = 28.349523125;
const ML_PER_FL_OZ = 29.5735295625;

const tenth = (value: number) => Math.round(value * 10) / 10;

export function portionUnits(units: Units): readonly PortionUnit[] {
  return units === 'lb'
    ? ['oz', 'fl_oz', 'pcs', 'serving']
    : ['g', 'ml', 'pcs', 'serving'];
}

export function toPortion(
  amount: number,
  unit: AmountUnit,
  units: Units,
): Portion {
  if (units === 'lb' && unit === 'g') {
    return { amount: tenth(amount / GRAMS_PER_OZ), unit: 'oz' };
  }
  if (units === 'lb' && unit === 'ml') {
    return { amount: tenth(amount / ML_PER_FL_OZ), unit: 'fl_oz' };
  }
  return { amount, unit };
}

export function fromPortion({ amount, unit }: Portion): {
  amount: number;
  unit: AmountUnit;
} {
  switch (unit) {
    case 'oz':
      return { amount: tenth(amount * GRAMS_PER_OZ), unit: 'g' };
    case 'fl_oz':
      return { amount: tenth(amount * ML_PER_FL_OZ), unit: 'ml' };
    default:
      return { amount: tenth(amount), unit };
  }
}

export function displayUnit(unit: AmountUnit, units: Units): PortionUnit {
  return toPortion(1, unit, units).unit;
}

export function defaultPer(unit: PortionUnit): number {
  return unit === 'g' || unit === 'ml' ? 100 : 1;
}
