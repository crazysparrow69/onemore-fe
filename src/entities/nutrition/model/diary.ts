import { z } from 'zod';

export const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type Meal = (typeof MEALS)[number];

export const AMOUNT_UNITS = ['g', 'ml', 'pcs', 'serving'] as const;
export type AmountUnit = (typeof AMOUNT_UNITS)[number];

export const MAX_NAME_LENGTH = 200;
export const MAX_CALORIES = 10000;
export const MAX_MACRO_G = 1000;
export const MAX_AMOUNT = 99999;
export const MIN_AMOUNT = 0.1;

const nutrients = {
  caloriesKcal: z.number(),
  proteinG: z.number().nullable(),
  fatG: z.number().nullable(),
  carbsG: z.number().nullable(),
};

export const foodEntrySchema = z.object({
  id: z.string(),
  localDate: z.string(),
  meal: z.enum(MEALS),
  name: z.string(),
  foodId: z.string().nullable(),
  catalogFoodId: z.string().nullable(),
  amount: z.number(),
  unit: z.enum(AMOUNT_UNITS),
  ...nutrients,
  createdAt: z.string(),
});

const totalsSchema = z.object({
  caloriesKcal: z.number(),
  proteinG: z.number(),
  fatG: z.number(),
  carbsG: z.number(),
});

export const daySchema = z.object({
  date: z.string(),
  entries: z.array(foodEntrySchema),
  totals: totalsSchema,
  target: totalsSchema.nullable(),
  remaining: totalsSchema.nullable(),
});

export const daySummarySchema = z.object({
  date: z.string(),
  entryCount: z.number(),
  totals: totalsSchema,
  target: totalsSchema.nullable(),
});

export const daySummaryListSchema = z.object({
  items: z.array(daySummarySchema),
});

export type FoodEntry = z.infer<typeof foodEntrySchema>;
export type Day = z.infer<typeof daySchema>;
export type Totals = z.infer<typeof totalsSchema>;
export type DaySummary = z.infer<typeof daySummarySchema>;

export interface Nutrients {
  caloriesKcal: number;
  proteinG: number | null;
  fatG: number | null;
  carbsG: number | null;
}

export interface FoodEntryInput {
  localDate: string;
  meal: Meal;
  foodId: string | null;
  catalogFoodId: string | null;
  amount: number;
}
