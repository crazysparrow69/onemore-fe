import type { Meal } from '@/entities/nutrition/model/diary';

export function mealAt(hour: number): Meal {
  if (hour >= 4 && hour < 11) {
    return 'breakfast';
  }
  if (hour >= 11 && hour < 16) {
    return 'lunch';
  }
  if (hour >= 16 && hour < 21) {
    return 'dinner';
  }
  return 'snack';
}
