import { MEALS, type Meal } from '@/entities/nutrition';
import { isCalendarDate } from '@/shared/lib';

export interface DiarySearch {
  date?: string;
}

export interface AddFoodSearch {
  date?: string;
  meal?: Meal;
}

export interface EditFoodSearch {
  date?: string;
  id?: string;
}

function parseDate(value: unknown): string | undefined {
  return typeof value === 'string' && isCalendarDate(value) ? value : undefined;
}

function parseMeal(value: unknown): Meal | undefined {
  return MEALS.find((meal) => meal === value);
}

function parseId(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export interface FoodPageSearch {
  id?: string;
  source?: 'catalog';
}

export function validateFoodSearch(
  search: Record<string, unknown>,
): FoodPageSearch {
  return {
    id: parseId(search.id),
    source: search.source === 'catalog' ? 'catalog' : undefined,
  };
}

export function validateDiarySearch(
  search: Record<string, unknown>,
): DiarySearch {
  return { date: parseDate(search.date) };
}

export function validateAddFoodSearch(
  search: Record<string, unknown>,
): AddFoodSearch {
  return { date: parseDate(search.date), meal: parseMeal(search.meal) };
}

export function validateEditFoodSearch(
  search: Record<string, unknown>,
): EditFoodSearch {
  return { date: parseDate(search.date), id: parseId(search.id) };
}

export function diarySearch(date: string, today: string): DiarySearch {
  return date === today ? {} : { date };
}
