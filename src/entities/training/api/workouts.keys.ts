import { SOCIAL_KEY } from '@/shared/lib';

export const workoutsKeys = {
  all: ['workouts'] as const,
  list: () => [...workoutsKeys.all, 'list'] as const,
  previous: (exerciseIds: readonly string[]) =>
    [...workoutsKeys.all, 'previous', exerciseIds] as const,
  ofUser: (userId: string) => [...SOCIAL_KEY, 'workouts', userId] as const,
  ofUserDetail: (userId: string, id: string) =>
    [...SOCIAL_KEY, 'workouts', userId, id] as const,
  ofPost: (postId: string) => [...SOCIAL_KEY, 'post-workout', postId] as const,
  detail: (id: string) => [...workoutsKeys.all, 'detail', id] as const,
};
