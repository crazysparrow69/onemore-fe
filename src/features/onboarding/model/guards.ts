import type { QueryClient } from '@tanstack/react-query';
import { redirect } from '@tanstack/react-router';
import { currentUserQuery } from '@/entities/user/api/current-user.query';
import type { CurrentUser } from '@/entities/user/api/current-user.service';

async function loadUser(queryClient: QueryClient): Promise<CurrentUser | null> {
  try {
    return await queryClient.query({
      ...currentUserQuery,
      staleTime: 'static',
    });
  } catch {
    return null;
  }
}

export async function requireOnboarded(
  queryClient: QueryClient,
): Promise<void> {
  const user = await loadUser(queryClient);
  if (user?.onboardedAt === null) {
    throw redirect({ to: '/onboarding' });
  }
}

export async function requireNotOnboarded(
  queryClient: QueryClient,
): Promise<void> {
  const user = await loadUser(queryClient);
  if (user?.onboardedAt) {
    throw redirect({ to: '/' });
  }
}
