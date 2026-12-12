import { z } from 'zod';
import {
  MAX_AMOUNT,
  MEALS,
  MIN_AMOUNT,
  toPortion,
  type AmountUnit,
  type Meal,
  type PortionUnit,
} from '@/entities/nutrition';
import type { Units } from '@/entities/user';
import { portionAmount } from '@/features/nutrition/model/food-form';

export interface PortionFormValues {
  amount: string;
  meal: Meal;
}

export interface PortionFormResult {
  amount: number;
  meal: Meal;
}

export function portionFormSchema(unit: PortionUnit) {
  return z
    .object({ amount: z.string(), meal: z.enum(MEALS) })
    .transform((values, ctx): PortionFormResult => {
      const amount = portionAmount(values.amount, unit, {
        min: MIN_AMOUNT,
        max: MAX_AMOUNT,
      });
      if (amount === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['amount'],
          message: 'validation.foodAmount',
        });
        return z.NEVER;
      }
      return { amount, meal: values.meal };
    });
}

export function portionValues(
  amount: number,
  unit: AmountUnit,
  meal: Meal,
  units: Units,
): PortionFormValues {
  return { amount: String(toPortion(amount, unit, units).amount), meal };
}

export interface AmountChip {
  amount: number;
  usual: boolean;
}

const CHIP_LIMIT = 3;

export function amountChips(
  usualAmount: number | null,
  recentAmounts: readonly number[],
): AmountChip[] {
  const distinct = [
    ...new Set(
      usualAmount === null ? recentAmounts : [usualAmount, ...recentAmounts],
    ),
  ];
  return distinct
    .slice(0, CHIP_LIMIT)
    .map((amount) => ({ amount, usual: amount === usualAmount }));
}
