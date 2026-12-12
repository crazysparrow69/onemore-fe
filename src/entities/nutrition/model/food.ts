import { z } from 'zod';
import {
  AMOUNT_UNITS,
  type AmountUnit,
  type Nutrients,
} from '@/entities/nutrition/model/diary';

export const MAX_NOTE_LENGTH = 2000;
export const MAX_PER_AMOUNT = 99999;
export const RECENT_AMOUNTS_LIMIT = 5;

const baseSchema = z.object({
  caloriesKcal: z.number(),
  proteinG: z.number().nullable(),
  fatG: z.number().nullable(),
  carbsG: z.number().nullable(),
});

export const foodSchema = z.object({
  id: z.string(),
  name: z.string(),
  unit: z.enum(AMOUNT_UNITS),
  base: baseSchema,
  note: z.string().nullable(),
  usualAmount: z.number().nullable(),
  recentAmounts: z.array(z.number()),
  useCount: z.number(),
  lastUsedAt: z.string(),
});

export const foodListSchema = z.object({
  items: z.array(foodSchema),
});

export type Food = z.infer<typeof foodSchema>;

export interface FoodInput extends Nutrients {
  name: string;
  unit: AmountUnit;
  perAmount: number | null;
  note: string | null;
}

export function baseAmountOf(unit: AmountUnit): number {
  return unit === 'g' || unit === 'ml' ? 100 : 1;
}

export function portionOfFood(food: Food): number {
  return food.usualAmount ?? baseAmountOf(food.unit);
}
