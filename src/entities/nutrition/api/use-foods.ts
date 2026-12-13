import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  deleteFood,
  fetchCatalogFood,
  fetchFood,
  fetchMyFoods,
  saveFood,
  searchFoods,
} from '@/entities/nutrition/api/foods.service';
import { nutritionKeys } from '@/entities/nutrition/api/nutrition.keys';
import { useCatalogLocale } from '@/entities/nutrition/api/use-catalog-locale';
import type { FoodInput } from '@/entities/nutrition/model/food';

const FOODS_STALE_MS = 60_000;

export interface FoodWrite {
  id: string;
  input: FoodInput;
}

export function useFoods(query: string) {
  const locale = useCatalogLocale();

  return useQuery({
    queryKey: nutritionKeys.foodSearch(query, locale),
    queryFn: () => searchFoods(query, locale),
    placeholderData: keepPreviousData,
    staleTime: FOODS_STALE_MS,
  });
}

export function useMyFoods(query: string) {
  return useInfiniteQuery({
    queryKey: nutritionKeys.myFoods(query),
    queryFn: ({ pageParam }) => fetchMyFoods(query, pageParam),
    initialPageParam: 0,
    getNextPageParam: (page, pages) => {
      const loaded = pages.reduce((sum, item) => sum + item.items.length, 0);
      return loaded < page.total && page.items.length > 0 ? loaded : undefined;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCatalogFood(id: string | undefined) {
  const locale = useCatalogLocale();

  return useQuery({
    queryKey: nutritionKeys.catalogFood(id ?? '', locale),
    queryFn: () => fetchCatalogFood(id ?? '', locale),
    enabled: id !== undefined,
  });
}

export function useFood(id: string | undefined) {
  return useQuery({
    queryKey: nutritionKeys.food(id ?? ''),
    queryFn: () => fetchFood(id ?? ''),
    enabled: id !== undefined,
  });
}

export function useSaveFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: FoodWrite) => saveFood(id, input),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: nutritionKeys.foods() });
    },
  });
}

export function useDeleteFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteFood(id),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: nutritionKeys.foods() });
    },
  });
}
