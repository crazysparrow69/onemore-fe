import {
  daySchema,
  daySummaryListSchema,
  foodEntrySchema,
  type Day,
  type DaySummary,
  type FoodEntry,
  type FoodEntryInput,
} from '@/entities/nutrition/model/diary';
import type { CatalogLocale } from '@/entities/nutrition/model/locale';
import { api } from '@/entities/user';
import { type ApiClient, parseResponse, resourcePath } from '@/shared/api';

export async function fetchDay(
  date: string,
  client: ApiClient = api,
): Promise<Day> {
  return parseResponse(
    daySchema,
    await client.get(resourcePath('/nutrition/days', date)),
  );
}

export async function fetchDaySummaries(
  from: string,
  to: string,
  client: ApiClient = api,
): Promise<DaySummary[]> {
  const result = parseResponse(
    daySummaryListSchema,
    await client.get('/nutrition/days', { from, to }),
  );
  return result.items;
}

export async function saveEntry(
  id: string,
  input: FoodEntryInput,
  locale: CatalogLocale,
  client: ApiClient = api,
): Promise<FoodEntry> {
  return parseResponse(
    foodEntrySchema,
    await client.put(resourcePath('/nutrition/entries', id), {
      ...input,
      foodId: input.foodId ?? undefined,
      catalogFoodId: input.catalogFoodId ?? undefined,
      locale,
    }),
  );
}

export function deleteEntry(
  id: string,
  client: ApiClient = api,
): Promise<void> {
  return client.delete(resourcePath('/nutrition/entries', id));
}
