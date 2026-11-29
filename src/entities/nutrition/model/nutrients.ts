import type { Nutrients } from '@/entities/nutrition/model/diary';

const KCAL_PER_G_PROTEIN = 4;
const KCAL_PER_G_FAT = 9;
const KCAL_PER_G_CARBS = 4;

const tenth = (value: number) => Math.round(value * 10) / 10;

export function scaleNutrients(nutrients: Nutrients, ratio: number): Nutrients {
  const scale = (value: number | null) =>
    value === null ? null : tenth(value * ratio);
  return {
    caloriesKcal: Math.round(nutrients.caloriesKcal * ratio),
    proteinG: scale(nutrients.proteinG),
    fatG: scale(nutrients.fatG),
    carbsG: scale(nutrients.carbsG),
  };
}

export function caloriesFromMacros({
  proteinG,
  fatG,
  carbsG,
}: Omit<Nutrients, 'caloriesKcal'>): number | null {
  if (proteinG === null || fatG === null || carbsG === null) {
    return null;
  }
  return Math.round(
    proteinG * KCAL_PER_G_PROTEIN +
      fatG * KCAL_PER_G_FAT +
      carbsG * KCAL_PER_G_CARBS,
  );
}
