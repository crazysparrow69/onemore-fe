import type { QueryClient } from '@tanstack/react-query';
import { nutritionKeys } from '@/entities/nutrition/api/nutrition.keys';

export async function invalidateTargets(
  queryClient: QueryClient,
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: nutritionKeys.targets() }),
    queryClient.invalidateQueries({ queryKey: nutritionKeys.days() }),
    queryClient.invalidateQueries({ queryKey: nutritionKeys.histories() }),
  ]);
}
