import { z } from 'zod';
import {
  MAX_AMOUNT,
  MAX_CALORIES,
  MAX_MACRO_G,
  MAX_NAME_LENGTH,
  MEALS,
  type AmountUnit,
  type EntrySource,
  type FoodEntryInput,
  type Meal,
  type Nutrients,
} from '@/entities/nutrition/model/diary';
import {
  fromPortion,
  PORTION_UNITS,
  portionUnits,
  toPortion,
  type Portion,
  type PortionUnit,
} from '@/entities/nutrition/model/portion';
import { parseDecimal, parseInteger } from '@/entities/training/model/format';
import type { Units } from '@/entities/user/api/current-user.service';

export interface EntryFormValues {
  name: string;
  meal: Meal;
  amount: string;
  unit: PortionUnit;
  calories: string;
  protein: string;
  fat: string;
  carbs: string;
}

export type EntryFormResult = Omit<FoodEntryInput, 'localDate' | 'source'>;

export interface Food extends Nutrients {
  name: string;
  amount: number | null;
  unit: AmountUnit | null;
}

export interface ScaleBase {
  portion: Portion;
  nutrients: Nutrients;
}

const tenth = (value: number) => Math.round(value * 10) / 10;

interface Bounds {
  parse: (text: string) => number | null;
  min: number;
  max: number;
  message: string;
}

const CALORIES: Bounds = {
  parse: parseInteger,
  min: 0,
  max: MAX_CALORIES,
  message: 'validation.foodCalories',
};

const MACRO: Bounds = {
  parse: parseDecimal,
  min: 0,
  max: MAX_MACRO_G,
  message: 'validation.foodMacro',
};

function inBounds(text: string, bounds: Bounds, ctx: z.RefinementCtx): number {
  const parsed = bounds.parse(text);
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

export const entryFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: 'validation.foodName' })
      .max(MAX_NAME_LENGTH, { error: 'validation.foodName' }),
    meal: z.enum(MEALS),
    amount: z.string().transform((value, ctx) => {
      if (value.trim() === '') {
        return null;
      }
      const parsed = parseDecimal(value);
      if (parsed === null || parsed <= 0) {
        ctx.addIssue({ code: 'custom', message: 'validation.foodAmount' });
        return z.NEVER;
      }
      return parsed;
    }),
    unit: z.enum(PORTION_UNITS),
    calories: requiredNumber(CALORIES),
    protein: macro,
    fat: macro,
    carbs: macro,
  })
  .transform((values, ctx): EntryFormResult => {
    const stored =
      values.amount === null
        ? null
        : fromPortion({ amount: values.amount, unit: values.unit });
    if (stored && (stored.amount <= 0 || stored.amount > MAX_AMOUNT)) {
      ctx.addIssue({
        code: 'custom',
        path: ['amount'],
        message: 'validation.foodAmount',
      });
      return z.NEVER;
    }
    return {
      name: values.name,
      meal: values.meal,
      amount: stored?.amount ?? null,
      unit: stored?.unit ?? null,
      caloriesKcal: values.calories,
      proteinG: values.protein === null ? null : tenth(values.protein),
      fatG: values.fat === null ? null : tenth(values.fat),
      carbsG: values.carbs === null ? null : tenth(values.carbs),
    };
  });

function numberText(value: number | null): string {
  return value === null ? '' : String(value);
}

export function nutrientValues(
  nutrients: Nutrients,
): Pick<EntryFormValues, 'calories' | 'protein' | 'fat' | 'carbs'> {
  return {
    calories: String(nutrients.caloriesKcal),
    protein: numberText(nutrients.proteinG),
    fat: numberText(nutrients.fatG),
    carbs: numberText(nutrients.carbsG),
  };
}

export function newEntryValues(
  name: string,
  meal: Meal,
  units: Units,
): EntryFormValues {
  return {
    name,
    meal,
    amount: '',
    unit: portionUnits(units)[0] ?? 'g',
    calories: '',
    protein: '',
    fat: '',
    carbs: '',
  };
}

export function foodValues(
  food: Food,
  meal: Meal,
  units: Units,
): EntryFormValues {
  const portion =
    food.amount !== null && food.unit !== null
      ? toPortion(food.amount, food.unit, units)
      : null;
  return {
    ...newEntryValues(food.name, meal, units),
    amount: portion ? String(portion.amount) : '',
    unit: portion?.unit ?? portionUnits(units)[0] ?? 'g',
    ...nutrientValues(food),
  };
}

export function scaleBaseOf(food: Food, units: Units): ScaleBase | null {
  if (food.amount === null || food.unit === null) {
    return null;
  }
  return {
    portion: toPortion(food.amount, food.unit, units),
    nutrients: {
      caloriesKcal: food.caloriesKcal,
      proteinG: food.proteinG,
      fatG: food.fatG,
      carbsG: food.carbsG,
    },
  };
}

export function foodInput(
  food: Food,
  localDate: string,
  meal: Meal,
  source: EntrySource,
): FoodEntryInput {
  return {
    localDate,
    meal,
    source,
    name: food.name,
    amount: food.amount,
    unit: food.unit,
    caloriesKcal: food.caloriesKcal,
    proteinG: food.proteinG,
    fatG: food.fatG,
    carbsG: food.carbsG,
  };
}
