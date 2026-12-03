import { QueryClient } from '@tanstack/react-query';
import { isRedirect } from '@tanstack/react-router';
import { describe, expect, it, vi } from 'vitest';
import { authKeys } from '@/entities/user/api/auth.keys';
import type { CurrentUser } from '@/entities/user/api/current-user.service';
import { requireSocialAccess } from '@/features/account/model/guards';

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

describe('requireSocialAccess', () => {
  it('sends a user blocked in the social part to the notice', async () => {
    const queryClient = clientWith({
      ...user,
      blockedAt: '2026-12-01T10:00:00.000Z',
    });

    await expect(redirectOf(requireSocialAccess(queryClient))).resolves.toBe(
      '/social-blocked',
    );
  });

  it('lets everyone else through', async () => {
    await expect(
      redirectOf(requireSocialAccess(clientWith(user))),
    ).resolves.toBeNull();
  });
});
