import { z } from 'zod';

export const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type Meal = (typeof MEALS)[number];

export const AMOUNT_UNITS = ['g', 'ml', 'pcs', 'serving'] as const;
export type AmountUnit = (typeof AMOUNT_UNITS)[number];

export const ENTRY_SOURCES = ['manual', 'suggestion'] as const;
export type EntrySource = (typeof ENTRY_SOURCES)[number];

export const MAX_NAME_LENGTH = 200;
export const MAX_CALORIES = 10000;
export const MAX_MACRO_G = 1000;
export const MAX_AMOUNT = 99999;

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
  amount: z.number().nullable(),
  unit: z.enum(AMOUNT_UNITS).nullable(),
  ...nutrients,
  source: z.enum(ENTRY_SOURCES),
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

export const suggestionSchema = z.object({
  id: z.string(),
  name: z.string(),
  amount: z.number().nullable(),
  unit: z.enum(AMOUNT_UNITS).nullable(),
  meal: z.enum(MEALS).nullable(),
  ...nutrients,
  useCount: z.number(),
  lastUsedAt: z.string(),
});

export const suggestionListSchema = z.object({
  items: z.array(suggestionSchema),
});

export type FoodEntry = z.infer<typeof foodEntrySchema>;
export type Day = z.infer<typeof daySchema>;
export type Totals = z.infer<typeof totalsSchema>;
export type DaySummary = z.infer<typeof daySummarySchema>;
export type Suggestion = z.infer<typeof suggestionSchema>;

export interface Nutrients {
  caloriesKcal: number;
  proteinG: number | null;
  fatG: number | null;
  carbsG: number | null;
}

export interface FoodEntryInput extends Nutrients {
  localDate: string;
  meal: Meal;
  name: string;
  amount: number | null;
  unit: AmountUnit | null;
  source: EntrySource;
}
