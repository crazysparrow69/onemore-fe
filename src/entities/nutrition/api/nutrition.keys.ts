export const nutritionKeys = {
  all: ['nutrition'] as const,
  target: (date: string) => [...nutritionKeys.all, 'target', date] as const,
  targets: () => [...nutritionKeys.all, 'target'] as const,
  days: () => [...nutritionKeys.all, 'day'] as const,
  day: (date: string) => [...nutritionKeys.days(), date] as const,
  histories: () => [...nutritionKeys.all, 'history'] as const,
  history: (today: string) => [...nutritionKeys.histories(), today] as const,
  suggestions: () => [...nutritionKeys.all, 'suggestions'] as const,
  suggestionSearch: (query: string) =>
    [...nutritionKeys.suggestions(), query] as const,
};
