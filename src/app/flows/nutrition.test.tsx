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
} from '@/entities/nutrition/api/diary.service';
import {
  deleteFood,
  fetchCatalogFood,
  fetchFood,
  fetchMyFoods,
  saveFood,
  searchFoods,
} from '@/entities/nutrition/api/foods.service';
import type { Day, FoodEntry } from '@/entities/nutrition/model/diary';
import type { Food } from '@/entities/nutrition/model/food';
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
}));

vi.mock('@/entities/nutrition/api/foods.service', () => ({
  searchFoods: vi.fn(),
  fetchMyFoods: vi.fn(),
  fetchCatalogFood: vi.fn(),
  fetchFood: vi.fn(),
  saveFood: vi.fn(),
  deleteFood: vi.fn(),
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
  foodId: null,
  catalogFoodId: null,
  amount: 150,
  unit: 'g',
  caloriesKcal: 400,
  proteinG: 8,
  fatG: 1,
  carbsG: 88,
  createdAt: '2026-11-28T10:00:00.000Z',
};

const oatmeal: Food = {
  id: 'food-1',
  kind: 'user',
  catalogFoodId: null,
  name: 'Oatmeal',
  unit: 'g',
  base: { caloriesKcal: 380, proteinG: 13, fatG: 7, carbsG: 67 },
  note: 'Cook with milk',
  usualAmount: 60,
  recentAmounts: [60, 80, 60],
  useCount: 5,
  lastUsedAt: '2026-11-27T07:00:00.000Z',
};

const banana: Food = {
  ...oatmeal,
  id: 'catalog-1',
  kind: 'catalog',
  name: 'Banana',
  unit: 'pcs',
  base: { caloriesKcal: 105, proteinG: 1.3, fatG: 0.4, carbsG: 27 },
  note: null,
  usualAmount: 1,
  recentAmounts: [],
  useCount: 0,
  lastUsedAt: null,
};

const eggs: Food = {
  ...oatmeal,
  id: 'food-2',
  name: 'Eggs',
  unit: 'pcs',
  base: { caloriesKcal: 70, proteinG: 6, fatG: 5, carbsG: 0.5 },
  note: null,
  usualAmount: 2,
  recentAmounts: [2],
  useCount: 3,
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
    vi.mocked(searchFoods).mockResolvedValue([]);
    vi.mocked(fetchFood).mockResolvedValue(oatmeal);
    vi.mocked(saveFood).mockImplementation((id, input) =>
      Promise.resolve({
        id,
        kind: 'user',
        catalogFoodId: input.basedOnCatalogFoodId ?? null,
        name: input.name,
        unit: input.unit,
        base: {
          caloriesKcal: input.caloriesKcal,
          proteinG: input.proteinG,
          fatG: input.fatG,
          carbsG: input.carbsG,
        },
        note: input.note,
        usualAmount: null,
        recentAmounts: [],
        useCount: 0,
        lastUsedAt: '2026-11-28T12:00:00.000Z',
      }),
    );
    vi.mocked(deleteFood).mockResolvedValue();
    vi.mocked(saveEntry).mockImplementation((id, input) =>
      Promise.resolve({
        ...rice,
        id,
        localDate: input.localDate,
        meal: input.meal,
        foodId: input.foodId,
        catalogFoodId: input.catalogFoodId,
        amount: input.amount,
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

  it('creates a new food and logs the first portion of it into the chosen meal', async () => {
    const history = await renderAt('/nutrition/add?meal=dinner');

    fireEvent.change(await screen.findByLabelText('Food name'), {
      target: { value: 'Soup' },
    });
    fireEvent.click(
      await screen.findByRole('button', { name: 'Create “Soup”' }),
    );
    fireEvent.change(await screen.findByLabelText('Values are for'), {
      target: { value: '250' },
    });
    fireEvent.change(await screen.findByLabelText('Calories, kcal'), {
      target: { value: '180' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/nutrition');
    });
    expect(saveFood).toHaveBeenCalledWith(expect.stringMatching(uuid), {
      name: 'Soup',
      unit: 'g',
      perAmount: 250,
      caloriesKcal: 180,
      proteinG: null,
      fatG: null,
      carbsG: null,
      note: null,
    });
    const [foodId] = vi.mocked(saveFood).mock.calls[0] ?? [];
    expect(saveEntry).toHaveBeenCalledWith(
      expect.stringMatching(uuid),
      {
        localDate: today,
        meal: 'dinner',
        foodId,
        catalogFoodId: null,
        amount: 250,
      },
      'en',
    );
  });

  it('starts a new food even when there are foods', async () => {
    vi.mocked(searchFoods).mockResolvedValue([oatmeal]);
    await renderAt('/nutrition/add?meal=breakfast');

    await screen.findByText('Oatmeal');
    fireEvent.click(screen.getByRole('button', { name: 'New food' }));

    const name = await screen.findByLabelText<HTMLInputElement>('Name');
    expect(name.value).toBe('');
  });

  it('adds the usual portion of a food in one tap and undoes it with the same id', async () => {
    vi.mocked(searchFoods).mockResolvedValue([oatmeal]);
    await renderAt('/nutrition/add?meal=breakfast');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Add Oatmeal now' }),
    );

    await waitFor(() => {
      expect(toastSpies.undo).toHaveBeenCalledTimes(1);
    });
    const [id, input] = vi.mocked(saveEntry).mock.calls[0] ?? [];
    expect(input).toEqual({
      localDate: today,
      meal: 'breakfast',
      foodId: 'food-1',
      catalogFoodId: null,
      amount: 60,
    });

    const undo = toastSpies.undo.mock.calls[0]?.[1] as
      { onClick: () => void } | undefined;
    undo?.onClick();

    await waitFor(() => {
      expect(deleteEntry).toHaveBeenCalledWith(id);
    });
  });

  it('keeps the order of the list when a food is added from it', async () => {
    vi.mocked(searchFoods).mockResolvedValue([oatmeal, eggs]);
    await renderAt('/nutrition/add?meal=breakfast');
    const names = () =>
      screen.getAllByRole('listitem').map((item) => item.textContent);
    await screen.findByText('Eggs');
    expect(names()[0]).toContain('Oatmeal');

    vi.mocked(searchFoods).mockResolvedValue([
      { ...eggs, usualAmount: 3 },
      oatmeal,
    ]);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Add Eggs now' }),
    );

    await waitFor(() => {
      expect(searchFoods).toHaveBeenCalledTimes(2);
    });
    await waitFor(() => {
      expect(names()[1]).toContain('3 pcs');
    });
    expect(names()[0]).toContain('Oatmeal');
  });

  it('logs another amount of a food and the totals follow the amount', async () => {
    vi.mocked(searchFoods).mockResolvedValue([oatmeal]);
    const history = await renderAt('/nutrition/add?meal=breakfast');

    fireEvent.click(await screen.findByText('Oatmeal'));

    const amount =
      await screen.findByLabelText<HTMLInputElement>('Amount eaten, g');
    expect(amount.value).toBe('60');
    expect(screen.getByText('228 kcal')).toBeTruthy();
    fireEvent.change(amount, { target: { value: '120' } });
    expect(await screen.findByText('456 kcal')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/nutrition');
    });
    expect(saveEntry).toHaveBeenCalledWith(
      expect.stringMatching(uuid),
      {
        localDate: today,
        meal: 'breakfast',
        foodId: 'food-1',
        catalogFoodId: null,
        amount: 120,
      },
      'en',
    );
  });

  it('picks a recent amount with one tap', async () => {
    vi.mocked(searchFoods).mockResolvedValue([oatmeal]);
    await renderAt('/nutrition/add?meal=breakfast');

    fireEvent.click(await screen.findByText('Oatmeal'));
    fireEvent.click(await screen.findByRole('button', { name: '80 g' }));

    const amount = screen.getByLabelText<HTMLInputElement>('Amount eaten, g');
    expect(amount.value).toBe('80');
  });

  it('edits the amount of an entry in place', async () => {
    const history = await renderAt(`/nutrition/edit?id=${rice.id}`);

    fireEvent.change(await screen.findByLabelText('Amount eaten, g'), {
      target: { value: '200' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/nutrition');
    });
    expect(saveEntry).toHaveBeenCalledWith(
      rice.id,
      {
        localDate: today,
        meal: 'lunch',
        foodId: null,
        catalogFoodId: null,
        amount: 200,
      },
      'en',
    );
  });

  it('edits a food and saves its values per the base amount', async () => {
    const history = await renderAt('/nutrition/food?id=food-1');

    fireEvent.change(await screen.findByLabelText('Calories, kcal'), {
      target: { value: '400' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(saveFood).toHaveBeenCalledTimes(1);
    });
    expect(saveFood).toHaveBeenCalledWith('food-1', {
      name: 'Oatmeal',
      unit: 'g',
      perAmount: 100,
      caloriesKcal: 400,
      proteinG: 13,
      fatG: 7,
      carbsG: 67,
      note: 'Cook with milk',
    });
    await waitFor(() => {
      expect(history.location.pathname).not.toBe('/nutrition/food');
    });
  });

  it('deletes a food after a confirmation', async () => {
    await renderAt('/nutrition/food?id=food-1');

    fireEvent.click(await screen.findByRole('button', { name: 'Delete food' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(deleteFood).toHaveBeenCalledWith('food-1');
    });
  });

  it('marks a standard food and logs it by its catalog id', async () => {
    vi.mocked(searchFoods).mockResolvedValue([banana, oatmeal]);
    await renderAt('/nutrition/add?meal=breakfast');

    expect(await screen.findAllByText('Standard')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Add Banana now' }));

    await waitFor(() => {
      expect(saveEntry).toHaveBeenCalledTimes(1);
    });
    expect(saveEntry).toHaveBeenCalledWith(
      expect.stringMatching(uuid),
      {
        localDate: today,
        meal: 'breakfast',
        foodId: null,
        catalogFoodId: 'catalog-1',
        amount: 1,
      },
      'en',
    );
  });

  it('shows a standard food read-only and saves a copy when the values change', async () => {
    vi.mocked(fetchCatalogFood).mockResolvedValue(banana);
    const history = await renderAt(
      '/nutrition/food?id=catalog-1&source=catalog',
    );

    expect(await screen.findByText('Standard')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Delete food' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Change values' }));

    fireEvent.change(await screen.findByLabelText('Calories, kcal'), {
      target: { value: '90' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create my copy' }));

    await waitFor(() => {
      expect(saveFood).toHaveBeenCalledTimes(1);
    });
    expect(saveFood).toHaveBeenCalledWith(
      expect.stringMatching(uuid),
      expect.objectContaining({
        name: 'Banana',
        unit: 'pcs',
        caloriesKcal: 90,
        basedOnCatalogFoodId: 'catalog-1',
      }),
    );
    await waitFor(() => {
      expect(history.location.search).not.toContain('source=catalog');
    });
  });

  it('lists own foods and opens one of them', async () => {
    vi.mocked(fetchMyFoods).mockResolvedValue({ items: [oatmeal], total: 1 });
    const history = await renderAt('/nutrition/foods');

    fireEvent.click(await screen.findByText('Oatmeal'));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/nutrition/food');
    });
    expect(history.location.search).toContain('id=food-1');
  });

  it('opens the list of own foods from the add page', async () => {
    vi.mocked(fetchMyFoods).mockResolvedValue({ items: [], total: 0 });
    const history = await renderAt('/nutrition/add?meal=breakfast');

    fireEvent.click(await screen.findByRole('link', { name: 'My foods' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/nutrition/foods');
    });
    expect(await screen.findByText(/You have no foods yet/)).toBeTruthy();
  });
});
