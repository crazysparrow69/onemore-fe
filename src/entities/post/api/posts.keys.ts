import { SOCIAL_KEY } from '@/shared/lib';

export const postKeys = {
  all: [...SOCIAL_KEY, 'posts'] as const,
  feed: () => [...postKeys.all, 'feed'] as const,
  byUser: (userId: string) => [...postKeys.all, 'user', userId] as const,
  detail: (id: string) => [...postKeys.all, 'detail', id] as const,
  comments: (postId: string) => [...SOCIAL_KEY, 'comments', postId] as const,
};
