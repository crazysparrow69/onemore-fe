export interface PeopleSearch {
  q?: string;
}

export function validatePeopleSearch(
  search: Record<string, unknown>,
): PeopleSearch {
  return typeof search.q === 'string' && search.q !== '' ? { q: search.q } : {};
}
