import type { TFunction } from 'i18next';
import type { Meal } from '@/entities/nutrition/model/diary';
import { toPortion } from '@/entities/nutrition/model/portion';
import { formatNumber } from '@/entities/training/model/format';
import type { Units } from '@/entities/user/api/current-user.service';
import type { Food } from '@/features/nutrition/model/entry-form';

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

function portionLabel(
  food: Food,
  units: Units,
  t: TFunction,
  language: string,
): string | null {
  if (food.amount === null || food.unit === null) {
    return null;
  }
  const portion = toPortion(food.amount, food.unit, units);
  return `${formatNumber(portion.amount, language)} ${t(`nutrition.units.${portion.unit}`)}`;
}

function macrosLabel(
  food: Food,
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
  food: Food,
  units: Units,
  t: TFunction,
  language: string,
): string {
  return [
    portionLabel(food, units, t, language),
    macrosLabel(food, t, language),
  ]
    .filter((part): part is string => part !== null)
    .join(' · ');
}
