import { z } from 'zod';
import {
  baseAmountOf,
  defaultPer,
  displayUnit,
  fromPortion,
  MAX_AMOUNT,
  MAX_CALORIES,
  MAX_MACRO_G,
  MAX_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  MAX_PER_AMOUNT,
  MEALS,
  MIN_AMOUNT,
  PORTION_UNITS,
  toPortion,
  type Food,
  type FoodInput,
  type Meal,
  type PortionUnit,
} from '@/entities/nutrition';
import { parseDecimal } from '@/entities/training';
import type { Units } from '@/entities/user';

export interface FoodFormValues {
  name: string;
  unit: PortionUnit;
  per: string;
  calories: string;
  protein: string;
  fat: string;
  carbs: string;
  note: string;
  amount: string;
  meal: Meal;
}

export interface FoodFormResult {
  food: FoodInput;
  amount: number;
  meal: Meal;
}

const tenth = (value: number) => Math.round(value * 10) / 10;

interface Bounds {
  min: number;
  max: number;
  message: string;
}

const CALORIES: Bounds = {
  min: 0,
  max: MAX_CALORIES,
  message: 'validation.foodCalories',
};

const MACRO: Bounds = {
  min: 0,
  max: MAX_MACRO_G,
  message: 'validation.foodMacro',
};

function inBounds(text: string, bounds: Bounds, ctx: z.RefinementCtx): number {
  const parsed = parseDecimal(text);
  if (parsed === null || parsed < bounds.min || parsed > bounds.max) {
    ctx.addIssue({ code: 'custom', message: bounds.message });
    return z.NEVER;
  }
  return parsed;
}

function requiredNumber(bounds: Bounds) {
  return z.string().transform((value, ctx) => inBounds(value, bounds, ctx));
}

function optionalNumber(bounds: Bounds) {
  return z
    .string()
    .transform((value, ctx) =>
      value.trim() === '' ? null : inBounds(value, bounds, ctx),
    );
}

const macro = optionalNumber(MACRO);

export function portionAmount(
  text: string,
  unit: PortionUnit,
  limit: { min: number; max: number },
): number | null {
  const parsed = parseDecimal(text);
  if (parsed === null || parsed <= 0) {
    return null;
  }
  const stored = fromPortion({ amount: parsed, unit }).amount;
  return stored >= limit.min && stored <= limit.max ? stored : null;
}

export const foodFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: 'validation.foodName' })
      .max(MAX_NAME_LENGTH, { error: 'validation.foodName' }),
    unit: z.enum(PORTION_UNITS),
    per: z.string(),
    calories: requiredNumber(CALORIES),
    protein: macro,
    fat: macro,
    carbs: macro,
    note: z
      .string()
      .trim()
      .max(MAX_NOTE_LENGTH, { error: 'validation.foodNote' }),
    amount: z.string(),
    meal: z.enum(MEALS),
  })
  .transform((values, ctx): FoodFormResult => {
    const per = portionAmount(values.per, values.unit, {
      min: MIN_AMOUNT,
      max: MAX_PER_AMOUNT,
    });
    const amount = portionAmount(values.amount, values.unit, {
      min: MIN_AMOUNT,
      max: MAX_AMOUNT,
    });
    if (per === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['per'],
        message: 'validation.foodAmount',
      });
    }
    if (amount === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['amount'],
        message: 'validation.foodAmount',
      });
    }
    if (per === null || amount === null) {
      return z.NEVER;
    }
    return {
      food: {
        name: values.name,
        unit: fromPortion({ amount: 1, unit: values.unit }).unit,
        perAmount: per,
        caloriesKcal: values.calories,
        proteinG: values.protein === null ? null : tenth(values.protein),
        fatG: values.fat === null ? null : tenth(values.fat),
        carbsG: values.carbs === null ? null : tenth(values.carbs),
        note: values.note === '' ? null : values.note,
      },
      amount,
      meal: values.meal,
    };
  });

function numberText(value: number | null): string {
  return value === null ? '' : String(value);
}

export function perText(unit: PortionUnit): string {
  return String(defaultPer(unit));
}

export function newFoodValues(
  name: string,
  meal: Meal,
  units: Units,
): FoodFormValues {
  const unit = units === 'lb' ? 'oz' : 'g';
  return {
    name,
    unit,
    per: perText(unit),
    calories: '',
    protein: '',
    fat: '',
    carbs: '',
    note: '',
    amount: perText(unit),
    meal,
  };
}

export function editFoodValues(
  food: Food,
  meal: Meal,
  units: Units,
): FoodFormValues {
  const unit = displayUnit(food.unit, units);
  const per = String(
    toPortion(baseAmountOf(food.unit), food.unit, units).amount,
  );
  return {
    name: food.name,
    unit,
    per,
    calories: String(tenth(food.base.caloriesKcal)),
    protein: numberText(
      food.base.proteinG === null ? null : tenth(food.base.proteinG),
    ),
    fat: numberText(food.base.fatG === null ? null : tenth(food.base.fatG)),
    carbs: numberText(
      food.base.carbsG === null ? null : tenth(food.base.carbsG),
    ),
    note: food.note ?? '',
    amount: per,
    meal,
  };
}

export function followedByUnit(
  current: string,
  from: PortionUnit,
  to: PortionUnit,
): string {
  return current === perText(from) ? perText(to) : current;
}
