import { QueryClient } from '@tanstack/react-query';
import { createMemoryHistory } from '@tanstack/react-router';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { createAppRouter } from '@/app/router';
import {
  fetchBody,
  fetchGoal,
  fetchLatestWeight,
  saveBody,
} from '@/entities/body/api/body.service';
import type { Body } from '@/entities/body/model/schemas';
import { fetchTarget } from '@/entities/nutrition/api/target.service';
import {
  completeOnboarding,
  fetchCurrentUser,
  patchCurrentUser,
  type CurrentUser,
} from '@/entities/user/api/current-user.service';

vi.mock('@/entities/user/api/auth.service', () => ({
  getSession: vi.fn(() => Promise.resolve({ email: 'ada@example.com' })),
  signOut: vi.fn(() => Promise.resolve()),
  signInWithEmail: vi.fn(() => Promise.resolve()),
  signUpWithEmail: vi.fn(() => Promise.resolve()),
  signInWithGoogle: vi.fn(() => Promise.resolve()),
  getAccessToken: vi.fn(() => Promise.resolve(null)),
  refreshAccessToken: vi.fn(() => Promise.resolve(null)),
}));

vi.mock('@/entities/user/api/current-user.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/user/api/current-user.service')
  >()),
  fetchCurrentUser: vi.fn(),
  patchCurrentUser: vi.fn(),
  completeOnboarding: vi.fn(),
}));

vi.mock('@/entities/body/api/body.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/body/api/body.service')
  >()),
  fetchBody: vi.fn(),
  saveBody: vi.fn(),
  fetchGoal: vi.fn(),
  fetchLatestWeight: vi.fn(),
}));

vi.mock('@/entities/nutrition/api/target.service', () => ({
  fetchTarget: vi.fn(),
  setManualTarget: vi.fn(),
  requestAutoTarget: vi.fn(),
}));

vi.mock('@/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), undo: vi.fn() },
}));

const user: CurrentUser = {
  id: 'user-1',
  email: 'ada@example.com',
  name: null,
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

const onboarded: CurrentUser = {
  ...user,
  onboardedAt: '2026-11-28T10:10:00.000Z',
};

const body: Body = {
  sex: 'male',
  birthDate: '1990-05-17',
  heightCm: 180,
  activityLevel: 'light',
  proteinGPerKg: null,
  fatSharePercent: null,
  updatedAt: '2026-11-28T10:05:00.000Z',
};

async function renderAt(path: string) {
  const history = createMemoryHistory({ initialEntries: [path] });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createAppRouter(history, client);
  await router.load();
  render(<App router={router} queryClient={client} />);
  return history;
}

describe('onboarding', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchCurrentUser).mockResolvedValue(user);
    vi.mocked(fetchBody).mockResolvedValue(null);
    vi.mocked(fetchGoal).mockResolvedValue(null);
    vi.mocked(fetchLatestWeight).mockResolvedValue(null);
    vi.mocked(fetchTarget).mockResolvedValue(null);
    vi.mocked(completeOnboarding).mockResolvedValue(onboarded);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('sends a new user to onboarding and skips the request when nothing changed', async () => {
    const history = await renderAt('/');

    expect(history.location.pathname).toBe('/onboarding');
    fireEvent.click(await screen.findByRole('button', { name: 'Next' }));

    await waitFor(() => {
      expect(history.location.search).toBe('?step=nutrition');
    });
    expect(patchCurrentUser).not.toHaveBeenCalled();
    expect(await screen.findByLabelText('Birth date')).toBeTruthy();
  });

  it('saves only the changed profile fields', async () => {
    vi.mocked(patchCurrentUser).mockResolvedValue({ ...user, name: 'Ada' });
    const history = await renderAt('/onboarding');

    fireEvent.change(await screen.findByLabelText('Name'), {
      target: { value: ' Ada ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    await waitFor(() => {
      expect(history.location.search).toBe('?step=nutrition');
    });
    expect(patchCurrentUser).toHaveBeenCalledWith({ name: 'Ada' });
  });

  it('resumes the body steps and finishes later without a target', async () => {
    vi.mocked(fetchBody).mockResolvedValue(body);
    const history = await renderAt('/onboarding?step=nutrition');

    expect(await screen.findByText('Step 3 of 4')).toBeTruthy();
    expect(saveBody).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Later' }));

    expect(
      await screen.findByText(/You can set up your target later/),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Get started' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/');
    });
    expect(completeOnboarding).toHaveBeenCalledTimes(1);
  });

  it('keeps an onboarded user out of onboarding', async () => {
    vi.mocked(fetchCurrentUser).mockResolvedValue(onboarded);

    const history = await renderAt('/onboarding');

    expect(history.location.pathname).toBe('/');
  });

  it('does not loop when the user cannot be loaded', async () => {
    vi.mocked(fetchCurrentUser).mockRejectedValue(new Error('offline'));

    const history = await renderAt('/');

    expect(history.location.pathname).toBe('/');
  });
});
