import type {
  AmountUnit,
  FoodEntry,
  Nutrients,
} from '@/entities/nutrition/model/diary';
import {
  baseAmountOf,
  foodRef,
  type Food,
} from '@/entities/nutrition/model/food';
import { scaleNutrients } from '@/entities/nutrition/model/nutrients';

export interface PortionSource {
  name: string;
  foodId: string | null;
  catalogFoodId: string | null;
  unit: AmountUnit;
  amount: number;
  nutrients: Nutrients;
}

export function foodSource(food: Food): PortionSource {
  return {
    name: food.name,
    ...foodRef(food),
    unit: food.unit,
    amount: baseAmountOf(food.unit),
    nutrients: food.base,
  };
}

export function entrySource(entry: FoodEntry): PortionSource {
  return {
    name: entry.name,
    foodId: entry.foodId,
    catalogFoodId: entry.catalogFoodId,
    unit: entry.unit,
    amount: entry.amount,
    nutrients: {
      caloriesKcal: entry.caloriesKcal,
      proteinG: entry.proteinG,
      fatG: entry.fatG,
      carbsG: entry.carbsG,
    },
  };
}

export function totalsOf(source: PortionSource, amount: number): Nutrients {
  return scaleNutrients(source.nutrients, amount / source.amount);
}
