export const nutritionKeys = {
  all: ['nutrition'] as const,
  target: (date: string) => [...nutritionKeys.all, 'target', date] as const,
  targets: () => [...nutritionKeys.all, 'target'] as const,
  days: () => [...nutritionKeys.all, 'day'] as const,
  day: (date: string) => [...nutritionKeys.days(), date] as const,
  histories: () => [...nutritionKeys.all, 'history'] as const,
  history: (today: string) => [...nutritionKeys.histories(), today] as const,
  foods: () => [...nutritionKeys.all, 'food'] as const,
  foodSearch: (query: string) =>
    [...nutritionKeys.foods(), 'search', query] as const,
  food: (id: string) => [...nutritionKeys.foods(), id] as const,
};
