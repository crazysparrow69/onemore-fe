import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  deleteFood,
  fetchFood,
  saveFood,
  searchFoods,
} from '@/entities/nutrition/api/foods.service';
import { nutritionKeys } from '@/entities/nutrition/api/nutrition.keys';
import type { FoodInput } from '@/entities/nutrition/model/food';

const FOODS_STALE_MS = 60_000;

export interface FoodWrite {
  id: string;
  input: FoodInput;
}

export function useFoods(query: string) {
  return useQuery({
    queryKey: nutritionKeys.foodSearch(query),
    queryFn: () => searchFoods(query),
    placeholderData: keepPreviousData,
    staleTime: FOODS_STALE_MS,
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
