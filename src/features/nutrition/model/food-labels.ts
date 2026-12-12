import type { TFunction } from 'i18next';
import {
  baseAmountOf,
  type AmountUnit,
  type Food,
  type Meal,
  type Nutrients,
  toPortion,
} from '@/entities/nutrition';
import { formatNumber } from '@/entities/training';
import type { Units } from '@/entities/user';

export interface Portioned extends Nutrients {
  amount: number;
  unit: AmountUnit;
}

export function mealLabel(t: TFunction, meal: Meal): string {
  return t(`nutrition.meals.${meal}`);
}

export function kcalLabel(
  t: TFunction,
  value: number,
  language: string,
): string {
  return `${formatNumber(value, language)} ${t('target.kcal')}`;
}

export function amountLabel(
  amount: number,
  unit: AmountUnit,
  units: Units,
  t: TFunction,
  language: string,
): string {
  const portion = toPortion(amount, unit, units);
  return `${formatNumber(portion.amount, language)} ${t(`nutrition.units.${portion.unit}`)}`;
}

export function macrosLabel(
  food: Portioned,
  t: TFunction,
  language: string,
): string | null {
  if (food.proteinG === null && food.fatG === null && food.carbsG === null) {
    return null;
  }
  const value = (grams: number | null) =>
    grams === null ? t('nutrition.notSet') : formatNumber(grams, language);
  return t('nutrition.macros', {
    protein: value(food.proteinG),
    fat: value(food.fatG),
    carbs: value(food.carbsG),
  });
}

export function foodDetails(
  food: Portioned,
  units: Units,
  t: TFunction,
  language: string,
): string {
  return [
    amountLabel(food.amount, food.unit, units, t, language),
    macrosLabel(food, t, language),
  ]
    .filter((part): part is string => part !== null)
    .join(' · ');
}

export function baseCaption(
  food: Food,
  units: Units,
  t: TFunction,
  language: string,
): string {
  const amount = baseAmountOf(food.unit);
  const nutrients = { ...food.base, amount, unit: food.unit };
  return t('nutrition.food.perBase', {
    amount: amountLabel(amount, food.unit, units, t, language),
    details: [
      kcalLabel(t, food.base.caloriesKcal, language),
      macrosLabel(nutrients, t, language),
    ]
      .filter((part): part is string => part !== null)
      .join(' · '),
  });
}
