import {
  foodListSchema,
  foodSchema,
  myFoodListSchema,
  type Food,
  type FoodInput,
} from '@/entities/nutrition/model/food';
import type { CatalogLocale } from '@/entities/nutrition/model/locale';
import { api } from '@/entities/user';
import { type ApiClient, parseResponse, resourcePath } from '@/shared/api';

export const FOOD_LIMIT = 10;
export const MY_FOODS_LIMIT = 30;

export interface MyFoodsPage {
  items: Food[];
  total: number;
}

export async function searchFoods(
  query: string,
  locale: CatalogLocale,
  client: ApiClient = api,
): Promise<Food[]> {
  const result = parseResponse(
    foodListSchema,
    await client.get('/nutrition/foods', {
      q: query,
      limit: FOOD_LIMIT,
      locale,
    }),
  );
  return result.items;
}

export async function fetchMyFoods(
  query: string,
  offset: number,
  client: ApiClient = api,
): Promise<MyFoodsPage> {
  return parseResponse(
    myFoodListSchema,
    await client.get('/nutrition/my-foods', {
      q: query,
      offset,
      limit: MY_FOODS_LIMIT,
    }),
  );
}

export async function fetchCatalogFood(
  id: string,
  locale: CatalogLocale,
  client: ApiClient = api,
): Promise<Food> {
  return parseResponse(
    foodSchema,
    await client.get(resourcePath('/nutrition/catalog-foods', id), { locale }),
  );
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
