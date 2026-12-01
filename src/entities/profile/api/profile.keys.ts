import type { UserListSource } from '@/entities/profile/api/profile.service';
import { SOCIAL_KEY } from '@/shared/lib';

export const profileKeys = {
  profile: (nickname: string) => [...SOCIAL_KEY, 'profile', nickname] as const,
  search: (query: string) => [...SOCIAL_KEY, 'search', query] as const,
  list: (source: UserListSource) => [...SOCIAL_KEY, 'people', source] as const,
};
