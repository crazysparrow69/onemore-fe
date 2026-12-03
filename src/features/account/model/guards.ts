import type { QueryClient } from '@tanstack/react-query';
import { redirect } from '@tanstack/react-router';
import { currentUserQuery } from '@/entities/user';

export async function requireSocialAccess(
  queryClient: QueryClient,
): Promise<void> {
  const user = await queryClient.query(currentUserQuery).catch(() => null);
  if (user?.blockedAt) {
    throw redirect({ to: '/social-blocked' });
  }
}
