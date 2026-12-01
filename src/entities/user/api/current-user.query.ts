import { queryOptions } from '@tanstack/react-query';
import { authKeys } from '@/entities/user/api/auth.keys';
import { fetchCurrentUser } from '@/entities/user/api/current-user.service';

const CURRENT_USER_STALE_MS = 60_000;

export const currentUserQuery = queryOptions({
  queryKey: authKeys.currentUser(),
  queryFn: () => fetchCurrentUser(),
  staleTime: CURRENT_USER_STALE_MS,
});
