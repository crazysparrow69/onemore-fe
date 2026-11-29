import { setUser } from '@sentry/react';
import { hashKey, type QueryClient } from '@tanstack/react-query';
import { currentUserQuery } from '@/entities/user/api/current-user.query';

export function trackUser(queryClient: QueryClient): () => void {
  const { queryKey } = currentUserQuery;
  const hash = hashKey(queryKey);

  return queryClient.getQueryCache().subscribe(({ query }) => {
    if (query.queryHash !== hash) {
      return;
    }
    const user = queryClient.getQueryData(queryKey);
    setUser(user ? { id: user.id } : null);
  });
}
