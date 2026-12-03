import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { currentUserQuery } from '@/entities/user/api/current-user.query';
import {
  fetchCurrentUser,
  type CurrentUser,
} from '@/entities/user/api/current-user.service';
import { RestEffects } from '@/features/workouts/components/RestEffects';

vi.mock('@/entities/user/api/current-user.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/user/api/current-user.service')
  >()),
  fetchCurrentUser: vi.fn(),
}));

const user: CurrentUser = {
  id: 'user-1',
  email: 'ada@example.com',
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
  onboardedAt: '2026-11-01T10:00:00.000Z',
  blockedAt: null,
  blockReason: null,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('RestEffects', () => {
  it('lets a retrying current user request finish while it is mounted', async () => {
    vi.mocked(fetchCurrentUser)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(user);
    const queryClient = new QueryClient();
    const pending = queryClient.query({
      ...currentUserQuery,
      retry: 1,
      retryDelay: 10,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <RestEffects />
      </QueryClientProvider>,
    );

    await expect(pending).resolves.toEqual(user);
    expect(fetchCurrentUser).toHaveBeenCalledTimes(2);
  });
});
