import { queryOptions } from '@tanstack/react-query';
import { authKeys } from '@/entities/user/api/auth.keys';
import { fetchCurrentUser } from '@/entities/user/api/current-user.service';

export const currentUserQuery = queryOptions({
  queryKey: authKeys.currentUser(),
  queryFn: () => fetchCurrentUser(),
});
