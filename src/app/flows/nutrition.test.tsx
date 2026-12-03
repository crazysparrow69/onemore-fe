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
  deleteEntry,
  fetchDay,
  fetchDaySummaries,
  saveEntry,
  searchSuggestions,
} from '@/entities/nutrition/api/diary.service';
import type {
  Day,
  FoodEntry,
  Suggestion,
} from '@/entities/nutrition/model/diary';
import {
  fetchCurrentUser,
  type CurrentUser,
} from '@/entities/user/api/current-user.service';
import { localDate, shiftLocalDate } from '@/shared/lib/local-date';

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
}));

vi.mock('@/entities/nutrition/api/diary.service', () => ({
  fetchDay: vi.fn(),
  fetchDaySummaries: vi.fn(),
  saveEntry: vi.fn(),
  deleteEntry: vi.fn(),
  searchSuggestions: vi.fn(),
  deleteSuggestion: vi.fn(),
}));

const toastSpies = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
  undo: vi.fn(),
}));

vi.mock('@/shared/lib/toast', () => ({ toast: toastSpies }));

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

const today = localDate(new Date(), user.timeZone);
const yesterday = shiftLocalDate(today, -1);

const rice: FoodEntry = {
  id: '019ac9d2-0000-7000-8000-000000000001',
  localDate: today,
  meal: 'lunch',
  name: 'Rice',
  amount: 150,
  unit: 'g',
  caloriesKcal: 400,
  proteinG: 8,
  fatG: 1,
  carbsG: 88,
  source: 'manual',
  createdAt: '2026-11-28T10:00:00.000Z',
};

const suggestion: Suggestion = {
  id: 'suggestion-1',
  name: 'Oatmeal',
  amount: 60,
  unit: 'g',
  meal: 'breakfast',
  caloriesKcal: 230,
  proteinG: 8,
  fatG: 4,
  carbsG: 40,
  useCount: 5,
  lastUsedAt: '2026-11-27T07:00:00.000Z',
};

const target = { caloriesKcal: 2000, proteinG: 120, fatG: 60, carbsG: 240 };

const day: Day = {
  date: today,
  entries: [rice],
  totals: { caloriesKcal: 400, proteinG: 8, fatG: 1, carbsG: 88 },
  target,
  remaining: { caloriesKcal: 1600, proteinG: 112, fatG: 59, carbsG: 152 },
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

const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('food diary', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchCurrentUser).mockResolvedValue(user);
    vi.mocked(fetchDay).mockResolvedValue(day);
    vi.mocked(searchSuggestions).mockResolvedValue([]);
    vi.mocked(saveEntry).mockImplementation((id, input) =>
      Promise.resolve({
        ...input,
        id,
        createdAt: '2026-11-28T12:00:00.000Z',
      }),
    );
    vi.mocked(deleteEntry).mockResolvedValue();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('shows what is left for the day', async () => {
    await renderAt('/nutrition');

    expect(await screen.findByText('1,600 kcal')).toBeTruthy();
    expect(screen.getByText('400 of 2,000 kcal')).toBeTruthy();
    expect(screen.getByText('Rice')).toBeTruthy();
  });

  it('lists eaten calories and macros by day and opens a day from it', async () => {
    vi.mocked(fetchDaySummaries).mockResolvedValue([
      {
        date: yesterday,
        entryCount: 6,
        totals: { caloriesKcal: 2150, proteinG: 140, fatG: 70.5, carbsG: 230 },
        target,
      },
      {
        date: today,
        entryCount: 1,
        totals: day.totals,
        target,
      },
    ]);
    const history = await renderAt('/nutrition');

    fireEvent.click(await screen.findByRole('button', { name: 'Today' }));

    const row = await screen.findByRole('link', { name: /Yesterday/ });
    expect(row.textContent).toContain('P 140 · F 70.5 · C 230');
    expect(row.textContent).toContain('2,150 kcal');
    expect(fetchDaySummaries).toHaveBeenCalledWith(
      shiftLocalDate(today, -30),
      today,
    );
    expect(
      within(screen.getByRole('dialog'))
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual([
      expect.stringMatching(/^Today/),
      expect.stringMatching(/^Yesterday/),
    ]);

    fireEvent.click(row);

    await waitFor(() => {
      expect(history.location.search).toBe(`?date=${yesterday}`);
    });
  });

  it('offers the target setup when there is no target', async () => {
    vi.mocked(fetchDay).mockResolvedValue({
      ...day,
      target: null,
      remaining: null,
    });

    await renderAt('/nutrition');

    expect(
      (
        await screen.findByRole('link', { name: 'Set up my target' })
      ).getAttribute('href'),
    ).toBe('/body/setup');
  });

  it('logs a new food into the chosen meal', async () => {
    const history = await renderAt('/nutrition/add?meal=dinner');

    fireEvent.change(await screen.findByLabelText('Food name'), {
      target: { value: 'Soup' },
    });
    fireEvent.click(
      await screen.findByRole('button', { name: 'Create “Soup”' }),
    );
    fireEvent.change(await screen.findByLabelText('Calories, kcal'), {
      target: { value: '180' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/nutrition');
    });
    expect(saveEntry).toHaveBeenCalledWith(expect.stringMatching(uuid), {
      name: 'Soup',
      meal: 'dinner',
      amount: null,
      unit: null,
      caloriesKcal: 180,
      proteinG: null,
      fatG: null,
      carbsG: null,
      localDate: today,
      source: 'manual',
    });
  });

  it('starts a new food even when there are suggestions', async () => {
    vi.mocked(searchSuggestions).mockResolvedValue([suggestion]);
    await renderAt('/nutrition/add?meal=breakfast');

    await screen.findByText('Oatmeal');
    fireEvent.click(screen.getByRole('button', { name: 'New food' }));

    const name = await screen.findByLabelText<HTMLInputElement>('Name');
    expect(name.value).toBe('');
  });

  it('adds a suggestion in one tap and undoes it with the same id', async () => {
    vi.mocked(searchSuggestions).mockResolvedValue([suggestion]);
    await renderAt('/nutrition/add?meal=breakfast');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Add Oatmeal now' }),
    );

    await waitFor(() => {
      expect(toastSpies.undo).toHaveBeenCalledTimes(1);
    });
    const [id, input] = vi.mocked(saveEntry).mock.calls[0] ?? [];
    expect(input).toMatchObject({
      name: 'Oatmeal',
      meal: 'breakfast',
      amount: 60,
      unit: 'g',
      caloriesKcal: 230,
      source: 'suggestion',
      localDate: today,
    });

    const undo = toastSpies.undo.mock.calls[0]?.[1] as
      { onClick: () => void } | undefined;
    undo?.onClick();

    await waitFor(() => {
      expect(deleteEntry).toHaveBeenCalledWith(id);
    });
  });

  it('edits an entry in place', async () => {
    const history = await renderAt(`/nutrition/edit?id=${rice.id}`);

    fireEvent.change(await screen.findByLabelText('Calories, kcal'), {
      target: { value: '420' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/nutrition');
    });
    expect(saveEntry).toHaveBeenCalledWith(
      rice.id,
      expect.objectContaining({
        caloriesKcal: 420,
        localDate: today,
        source: 'manual',
      }),
    );
  });
});
