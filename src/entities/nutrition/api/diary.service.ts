import {
  daySchema,
  daySummaryListSchema,
  foodEntrySchema,
  suggestionListSchema,
  type Day,
  type DaySummary,
  type FoodEntry,
  type FoodEntryInput,
  type Suggestion,
} from '@/entities/nutrition/model/diary';
import { api } from '@/entities/user/api/http';
import type { ApiClient } from '@/shared/api/client';
import { parseResponse, resourcePath } from '@/shared/api/parse';

export const SUGGESTION_LIMIT = 10;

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
  client: ApiClient = api,
): Promise<FoodEntry> {
  return parseResponse(
    foodEntrySchema,
    await client.put(resourcePath('/nutrition/entries', id), input),
  );
}

export function deleteEntry(
  id: string,
  client: ApiClient = api,
): Promise<void> {
  return client.delete(resourcePath('/nutrition/entries', id));
}

export async function searchSuggestions(
  query: string,
  client: ApiClient = api,
): Promise<Suggestion[]> {
  const result = parseResponse(
    suggestionListSchema,
    await client.get('/nutrition/suggestions', {
      q: query,
      limit: SUGGESTION_LIMIT,
    }),
  );
  return result.items;
}

export function deleteSuggestion(
  id: string,
  client: ApiClient = api,
): Promise<void> {
  return client.delete(resourcePath('/nutrition/suggestions', id));
}
