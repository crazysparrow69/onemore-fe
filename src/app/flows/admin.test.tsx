import { QueryClient } from '@tanstack/react-query';
import { createMemoryHistory } from '@tanstack/react-router';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { createAppRouter } from '@/app/router';
import {
  fetchExerciseDictionaries,
  type ExerciseDictionaries,
} from '@/entities/exercise/api/exercises.service';
import { fetchFeed } from '@/entities/post/api/posts.service';
import {
  fetchCurrentUser,
  type CurrentUser,
} from '@/entities/user/api/current-user.service';
import {
  blockUser,
  deleteUser,
  dismissReport,
  fetchCatalog,
  fetchReports,
  fetchStats,
  fetchUser,
  fetchUserPosts,
  saveCatalogExercise,
  type AdminReport,
  type AdminUserDetails,
  type CatalogDetails,
} from '@/features/admin/api/admin.service';
import { i18n } from '@/shared/i18n';

vi.mock('@/entities/user/api/auth.service', () => ({
  getSession: vi.fn(() => Promise.resolve({ email: 'ada@example.com' })),
  signOut: vi.fn(() => Promise.resolve()),
  requestPasswordReset: vi.fn(() => Promise.resolve()),
  checkPasswordResetCode: vi.fn(() => Promise.resolve()),
  resetPassword: vi.fn(() => Promise.resolve()),
  resendVerificationCode: vi.fn(() => Promise.resolve()),
  verifyEmailCode: vi.fn(() => Promise.resolve()),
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
}));

vi.mock(
  '@/entities/exercise/api/exercises.service',
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import('@/entities/exercise/api/exercises.service')
    >()),
    fetchExerciseDictionaries: vi.fn(),
  }),
);

vi.mock('@/entities/post/api/posts.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/post/api/posts.service')
  >()),
  fetchFeed: vi.fn(),
}));

vi.mock('@/features/admin/api/admin.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/features/admin/api/admin.service')
  >()),
  blockUser: vi.fn(),
  deleteUser: vi.fn(),
  dismissReport: vi.fn(),
  fetchCatalog: vi.fn(),
  fetchReports: vi.fn(),
  fetchStats: vi.fn(),
  fetchUser: vi.fn(),
  fetchUserPosts: vi.fn(),
  saveCatalogExercise: vi.fn(),
}));

const toastSpies = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
}));

vi.mock('@/shared/lib/toast', () => ({ toast: toastSpies }));

const regular: CurrentUser = {
  id: 'user-1',
  email: 'ada@example.com',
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
  onboardedAt: '2026-11-01T10:00:00.000Z',
  blockedAt: null,
  blockReason: null,
  createdAt: '2026-01-01T00:00:00.000Z',
};

const admin: CurrentUser = { ...regular, role: 'admin' };

const report: AdminReport = {
  id: '019a0000-0000-7000-8000-0000000000e1',
  targetType: 'post',
  targetId: '019a0000-0000-7000-8000-0000000000a1',
  reason: 'spam',
  reporterNickname: 'vlad',
  targetNickname: 'bohdan',
  targetText: 'Buy my coins',
  targetAuthorId: 'user-2',
  targetPostId: null,
  targetPhotos: [],
  targetExists: true,
  targetHidden: false,
  sameTargetOpenCount: 2,
  resolution: null,
  resolvedAt: null,
  resolvedByNickname: null,
  createdAt: '2026-12-01T10:00:00.000Z',
};

const target: AdminUserDetails = {
  id: 'user-2',
  email: 'bohdan@example.com',
  nickname: 'bohdan',
  name: 'Bohdan',
  avatar: null,
  role: 'user',
  blockedAt: null,
  createdAt: '2026-10-01T10:00:00.000Z',
  language: 'uk',
  onboardedAt: '2026-10-01T10:05:00.000Z',
  blockReason: null,
  blockedByNickname: null,
  lastWorkoutAt: null,
  counts: {
    workouts: 12,
    posts: 3,
    comments: 7,
    followers: 1,
    following: 2,
    reportsAgainst: 2,
    reportsFiled: 0,
  },
};

const dictionaries: ExerciseDictionaries = {
  locale: 'en',
  muscleGroups: [
    {
      id: 'upper_body',
      label: 'Upper body',
      muscles: [
        { id: 'chest', label: 'Chest', primaryOnly: false },
        { id: 'triceps', label: 'Triceps', primaryOnly: false },
      ],
    },
  ],
  equipment: [
    { id: 'none', label: 'Bodyweight' },
    { id: 'barbell', label: 'Barbell' },
  ],
  types: [
    {
      id: 'weight_reps',
      label: 'Weight and reps',
      example: 'Bench',
      fields: [],
    },
  ],
  categories: [],
  levels: [],
  forces: [],
  mechanics: [],
};

const catalogDetails: CatalogDetails = {
  id: '019a0000-0000-7000-8000-0000000000f1',
  source: 'onemore',
  type: 'weight_reps',
  primaryMuscles: ['chest'],
  secondaryMuscles: [],
  equipment: 'barbell',
  category: null,
  force: null,
  mechanic: null,
  level: null,
  photoId: null,
  imageKeys: [],
  translations: { en: null, uk: null },
  curated: true,
  archivedAt: null,
  usersCount: 0,
  typeLocked: false,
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

describe('admin panel', () => {
  beforeEach(async () => {
    vi.stubEnv('VITE_CLOUDINARY_CLOUD_NAME', 'test-cloud');
    await i18n.changeLanguage('en');
    vi.mocked(fetchCurrentUser).mockResolvedValue(admin);
    vi.mocked(fetchStats).mockResolvedValue({
      users: 120,
      newUsers7d: 5,
      newUsers30d: 20,
      blockedUsers: 1,
      activeUsers7d: 40,
      workouts7d: 90,
      posts7d: 14,
      comments7d: 33,
      openReports: 4,
    });
    vi.mocked(fetchReports).mockResolvedValue({
      items: [report],
      nextCursor: null,
    });
    vi.mocked(dismissReport).mockResolvedValue();
    vi.mocked(fetchUser).mockResolvedValue(target);
    vi.mocked(fetchUserPosts).mockResolvedValue({
      items: [],
      nextCursor: null,
    });
    vi.mocked(blockUser).mockResolvedValue();
    vi.mocked(deleteUser).mockResolvedValue();
    vi.mocked(fetchExerciseDictionaries).mockResolvedValue(dictionaries);
    vi.mocked(fetchCatalog).mockResolvedValue({
      items: [],
      total: 0,
      nextOffset: null,
    });
    vi.mocked(saveCatalogExercise).mockResolvedValue(catalogDetails);
    vi.mocked(fetchFeed).mockResolvedValue({ items: [], nextCursor: null });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  it('sends a regular user away from the admin panel', async () => {
    vi.mocked(fetchCurrentUser).mockResolvedValue(regular);

    const history = await renderAt('/admin/users');

    await waitFor(() => {
      expect(history.location.pathname).toBe('/');
    });
    expect(fetchStats).not.toHaveBeenCalled();
  });

  it('offers the panel in the settings only to an admin', async () => {
    const history = await renderAt('/settings');

    fireEvent.click(await screen.findByRole('link', { name: 'Admin panel' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/admin');
    });
    expect(await screen.findByText('120')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Reports/ })).toBeTruthy();
  });

  it('does not show the settings button to a regular user', async () => {
    vi.mocked(fetchCurrentUser).mockResolvedValue(regular);
    await renderAt('/settings');

    await screen.findByRole('button', { name: 'Sign out' });

    expect(screen.queryByRole('link', { name: 'Admin panel' })).toBeNull();
  });

  it('dismisses a report', async () => {
    await renderAt('/admin/reports');

    expect(await screen.findByText('Buy my coins')).toBeTruthy();
    expect(screen.getByText('2 open reports on this item')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

    await waitFor(() => {
      expect(dismissReport).toHaveBeenCalledWith(report.id);
    });
  });

  it('blocks a user with an optional reason', async () => {
    await renderAt('/admin/users/user-2');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Block in social' }),
    );
    const sheet = await screen.findByRole('dialog');
    fireEvent.change(
      within(sheet).getByLabelText('Reason shown to the user (optional)'),
      { target: { value: ' Spam ' } },
    );
    fireEvent.click(
      within(sheet).getByRole('button', { name: 'Block in social' }),
    );

    await waitFor(() => {
      expect(blockUser).toHaveBeenCalledWith('user-2', 'Spam');
    });
  });

  it('blocks a user without any reason', async () => {
    await renderAt('/admin/users/user-2');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Block in social' }),
    );
    const sheet = await screen.findByRole('dialog');
    fireEvent.click(
      within(sheet).getByRole('button', { name: 'Block in social' }),
    );

    await waitFor(() => {
      expect(blockUser).toHaveBeenCalledWith('user-2', '');
    });
  });

  it('shows what will be erased before deleting an account', async () => {
    const history = await renderAt('/admin/users/user-2');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Delete account' }),
    );
    const sheet = await screen.findByRole('dialog');
    expect(
      within(sheet).getByText(/12 workouts, 3 posts, 7 comments/),
    ).toBeTruthy();
    expect(deleteUser).not.toHaveBeenCalled();
    fireEvent.click(
      within(sheet).getByRole('button', { name: 'Delete forever' }),
    );

    await waitFor(() => {
      expect(deleteUser).toHaveBeenCalledWith('user-2');
    });
    await waitFor(() => {
      expect(history.location.pathname).toBe('/admin/users');
    });
  });

  it('gives no block or delete buttons for another admin', async () => {
    vi.mocked(fetchUser).mockResolvedValue({ ...target, role: 'admin' });
    await renderAt('/admin/users/user-2');

    expect(
      await screen.findByText('You cannot do this to another admin'),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Delete account' })).toBeNull();
    expect(
      screen.queryByRole('button', { name: 'Block in social' }),
    ).toBeNull();
  });

  it('creates a shared exercise with both names', async () => {
    const history = await renderAt('/admin/exercises/new');

    const save = await screen.findByRole('button', { name: 'Save' });
    expect(save.hasAttribute('disabled')).toBe(true);
    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'Жим лежачи' },
    });
    fireEvent.click(screen.getByRole('radio', { name: /English/ }));
    fireEvent.change(await screen.findByLabelText('Name'), {
      target: { value: 'Bench press' },
    });
    fireEvent.change(screen.getByLabelText('Exercise type'), {
      target: { value: 'weight_reps' },
    });
    const [primaryChest] = screen.getAllByRole('button', { name: 'Chest' });
    expect(primaryChest).toBeDefined();
    fireEvent.click(primaryChest ?? document.body);
    await waitFor(() => {
      expect(save.hasAttribute('disabled')).toBe(false);
    });
    fireEvent.click(save);

    await waitFor(() => {
      expect(saveCatalogExercise).toHaveBeenCalled();
    });
    const [id, body] = vi.mocked(saveCatalogExercise).mock.calls[0] ?? [];
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(body).toMatchObject({
      type: 'weight_reps',
      primaryMuscles: ['chest'],
      photoId: null,
      translations: {
        uk: { name: 'Жим лежачи' },
        en: { name: 'Bench press' },
      },
    });
    await waitFor(() => {
      expect(history.location.pathname).toBe('/admin/exercises');
    });
  });
});

describe('a user blocked in the social part', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    vi.mocked(fetchCurrentUser).mockResolvedValue({
      ...regular,
      blockedAt: '2026-12-02T10:00:00.000Z',
      blockReason: 'Spam in comments',
    });
    vi.mocked(fetchFeed).mockResolvedValue({ items: [], nextCursor: null });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('sees the reason on the home page instead of the feed', async () => {
    await renderAt('/');

    expect(
      await screen.findByText(
        'Social features are turned off for your account',
      ),
    ).toBeTruthy();
    expect(screen.getByText(/Spam in comments/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Find people' })).toBeNull();
    expect(fetchFeed).not.toHaveBeenCalled();
  });

  it('is taken from the social pages to the notice', async () => {
    const history = await renderAt('/people');

    await waitFor(() => {
      expect(history.location.pathname).toBe('/social-blocked');
    });
    expect(await screen.findByText(/Spam in comments/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Settings' })).toBeTruthy();
  });
});
