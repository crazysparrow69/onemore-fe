import { QueryClient } from '@tanstack/react-query';
import { isRedirect } from '@tanstack/react-router';
import { describe, expect, it, vi } from 'vitest';
import { authKeys } from '@/entities/user/api/auth.keys';
import type { CurrentUser } from '@/entities/user/api/current-user.service';
import { requireAdmin } from '@/features/admin/model/guards';

vi.mock('@/entities/user/api/current-user.service', () => ({
  fetchCurrentUser: () => Promise.reject(new Error('offline')),
}));

const user: CurrentUser = {
  id: 'user-1',
  email: 'a@b.co',
  name: 'Ada',
  nickname: 'ada',
  role: 'user',
  language: 'en',
  units: 'kg',
  timeZone: 'Europe/Kyiv',
  avatar: null,
  bio: null,
  profileVisibility: 'public',
  workoutsVisibility: 'followers',
  onboardedAt: '2026-11-28T10:00:00.000Z',
  blockedAt: null,
  blockReason: null,
  createdAt: '2026-11-01T10:00:00.000Z',
};

function clientWith(current: CurrentUser): QueryClient {
  const queryClient = new QueryClient();
  queryClient.setQueryData(authKeys.currentUser(), current);
  return queryClient;
}

async function redirectOf(check: Promise<void>): Promise<string | null> {
  try {
    await check;
    return null;
  } catch (error) {
    if (isRedirect(error)) {
      return String(error.options.to);
    }
    throw error;
  }
}

describe('requireAdmin', () => {
  it('sends a regular user home', async () => {
    await expect(redirectOf(requireAdmin(clientWith(user)))).resolves.toBe('/');
  });

  it('lets an admin in', async () => {
    const queryClient = clientWith({ ...user, role: 'admin' });

    await expect(redirectOf(requireAdmin(queryClient))).resolves.toBeNull();
  });

  it('does not bounce anyone when the user cannot be loaded', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    await expect(redirectOf(requireAdmin(queryClient))).resolves.toBeNull();
  });
});
