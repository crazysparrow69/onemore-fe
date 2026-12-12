import {
  foodListSchema,
  foodSchema,
  type Food,
  type FoodInput,
} from '@/entities/nutrition/model/food';
import { api } from '@/entities/user';
import { type ApiClient, parseResponse, resourcePath } from '@/shared/api';

export const FOOD_LIMIT = 10;

export async function searchFoods(
  query: string,
  client: ApiClient = api,
): Promise<Food[]> {
  const result = parseResponse(
    foodListSchema,
    await client.get('/nutrition/foods', { q: query, limit: FOOD_LIMIT }),
  );
  return result.items;
}

export async function fetchFood(
  id: string,
  client: ApiClient = api,
): Promise<Food> {
  return parseResponse(
    foodSchema,
    await client.get(resourcePath('/nutrition/foods', id)),
  );
}

export async function saveFood(
  id: string,
  input: FoodInput,
  client: ApiClient = api,
): Promise<Food> {
  return parseResponse(
    foodSchema,
    await client.put(resourcePath('/nutrition/foods', id), input),
  );
}

export function deleteFood(id: string, client: ApiClient = api): Promise<void> {
  return client.delete(resourcePath('/nutrition/foods', id));
}
