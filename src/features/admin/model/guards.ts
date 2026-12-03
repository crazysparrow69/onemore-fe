import type { QueryClient } from '@tanstack/react-query';
import { redirect } from '@tanstack/react-router';
import { currentUserQuery } from '@/entities/user';

export async function requireAdmin(queryClient: QueryClient): Promise<void> {
  const user = await queryClient.query(currentUserQuery).catch(() => null);
  if (user && user.role !== 'admin') {
    throw redirect({ to: '/' });
  }
}
