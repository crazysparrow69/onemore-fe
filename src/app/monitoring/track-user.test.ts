import { setUser } from '@sentry/react';
import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { trackUser } from '@/app/monitoring/track-user';
import { currentUserQuery } from '@/entities/user/api/current-user.query';
import type { CurrentUser } from '@/entities/user/api/current-user.service';

vi.mock('@sentry/react', () => ({ setUser: vi.fn() }));

const user: CurrentUser = {
  id: 'user-1',
  email: 'me@example.test',
  name: 'Me',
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
  createdAt: '2026-11-01T00:00:00.000Z',
};

describe('trackUser', () => {
  it('sends only the id of the signed-in user and clears it on sign-out', () => {
    const queryClient = new QueryClient();
    const stop = trackUser(queryClient);

    queryClient.setQueryData(currentUserQuery.queryKey, user);
    expect(setUser).toHaveBeenLastCalledWith({ id: 'user-1' });

    queryClient.clear();
    expect(setUser).toHaveBeenLastCalledWith(null);

    stop();
  });

  it('ignores other queries', () => {
    const queryClient = new QueryClient();
    const stop = trackUser(queryClient);

    queryClient.setQueryData(['workouts'], []);
    expect(setUser).not.toHaveBeenCalled();

    stop();
  });
});
