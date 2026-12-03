import { QueryClient } from '@tanstack/react-query';
import { isRedirect } from '@tanstack/react-router';
import { describe, expect, it, vi } from 'vitest';
import { authKeys } from '@/entities/user/api/auth.keys';
import type { CurrentUser } from '@/entities/user/api/current-user.service';
import {
  requireNotOnboarded,
  requireOnboarded,
} from '@/features/onboarding/model/guards';

vi.mock('@/entities/user/api/current-user.service', () => ({
  fetchCurrentUser: () => Promise.reject(new Error('offline')),
}));

const user: CurrentUser = {
  id: 'user-1',
  email: 'a@b.co',
  name: 'Ada',
  nickname: null,
  role: 'user',
  language: 'en',
  units: 'kg',
  timeZone: 'Europe/Kyiv',
  avatar: null,
  bio: null,
  profileVisibility: 'public',
  workoutsVisibility: 'followers',
  onboardedAt: null,
  blockedAt: null,
  blockReason: null,
  createdAt: '2026-11-28T10:00:00.000Z',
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

describe('onboarding guards', () => {
  it('sends a user who has not finished onboarding to it', async () => {
    const queryClient = clientWith(user);

    await expect(redirectOf(requireOnboarded(queryClient))).resolves.toBe(
      '/onboarding',
    );
    await expect(
      redirectOf(requireNotOnboarded(queryClient)),
    ).resolves.toBeNull();
  });

  it('keeps an onboarded user out of onboarding', async () => {
    const queryClient = clientWith({
      ...user,
      onboardedAt: '2026-11-28T10:05:00.000Z',
    });

    await expect(redirectOf(requireOnboarded(queryClient))).resolves.toBeNull();
    await expect(redirectOf(requireNotOnboarded(queryClient))).resolves.toBe(
      '/',
    );
  });

  it('does not redirect when the user cannot be loaded', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    await expect(redirectOf(requireOnboarded(queryClient))).resolves.toBeNull();
  });
});
