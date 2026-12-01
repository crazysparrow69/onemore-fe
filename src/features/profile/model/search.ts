export interface ProfileSearch {
  tab?: 'workouts';
}

export function validateProfileSearch(
  search: Record<string, unknown>,
): ProfileSearch {
  return search.tab === 'workouts' ? { tab: 'workouts' } : {};
}
