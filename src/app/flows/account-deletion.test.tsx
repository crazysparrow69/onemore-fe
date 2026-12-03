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
  deleteAccount,
  requestDeletionCode,
} from '@/entities/user/api/account-deletion.service';
import { signOut } from '@/entities/user/api/auth.service';
import {
  fetchCurrentUser,
  type CurrentUser,
} from '@/entities/user/api/current-user.service';
import { ApiError } from '@/shared/api/error';
import { i18n } from '@/shared/i18n';

vi.mock('@/entities/user/api/auth.service', () => ({
  getSession: vi.fn(() => Promise.resolve({ email: 'ada@example.com' })),
  signOut: vi.fn(() => Promise.resolve()),
  signInWithEmail: vi.fn(() => Promise.resolve()),
  signUpWithEmail: vi.fn(() => Promise.resolve()),
  signInWithGoogle: vi.fn(() => Promise.resolve()),
  requestPasswordReset: vi.fn(() => Promise.resolve()),
  getAccessToken: vi.fn(() => Promise.resolve(null)),
  refreshAccessToken: vi.fn(() => Promise.resolve(null)),
}));

vi.mock('@/entities/user/api/current-user.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/user/api/current-user.service')
  >()),
  fetchCurrentUser: vi.fn(),
}));

vi.mock('@/entities/user/api/account-deletion.service', () => ({
  requestDeletionCode: vi.fn(),
  deleteAccount: vi.fn(),
}));

const toastSpies = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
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

async function renderAt(path: string) {
  const history = createMemoryHistory({ initialEntries: [path] });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createAppRouter(history, client);
  await router.load();
  render(<App router={router} queryClient={client} />);
  return { history, client };
}

async function openCodeStep() {
  fireEvent.click(
    await screen.findByRole('button', {
      name: 'Send a code to ada@example.com',
    }),
  );
  return screen.findByLabelText('Confirmation code');
}

describe('account deletion', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    vi.mocked(fetchCurrentUser).mockResolvedValue(user);
    vi.mocked(requestDeletionCode).mockResolvedValue();
    vi.mocked(deleteAccount).mockResolvedValue();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('is reachable from the settings page', async () => {
    const { history } = await renderAt('/settings');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Delete account' }),
    );

    await waitFor(() => {
      expect(history.location.pathname).toBe('/settings/delete-account');
    });
  });

  it('does not email a code until the user asks for it', async () => {
    await renderAt('/settings/delete-account');

    await screen.findByRole('button', {
      name: 'Send a code to ada@example.com',
    });

    expect(requestDeletionCode).not.toHaveBeenCalled();
  });

  it('deletes only after the code is entered and confirmed', async () => {
    const { history, client } = await renderAt('/settings/delete-account');
    client.setQueryData(['workouts'], [{ id: 'w1' }]);
    const code = await openCodeStep();

    expect(requestDeletionCode).toHaveBeenCalledOnce();
    fireEvent.change(code, { target: { value: '123456' } });
    expect(deleteAccount).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Delete forever' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/sign-in');
    });
    expect(vi.mocked(deleteAccount).mock.calls[0]?.[0]).toBe('123456');
    expect(signOut).toHaveBeenCalledOnce();
    expect(client.getQueryData(['workouts'])).toBeUndefined();
    expect(toastSpies.success).toHaveBeenLastCalledWith(
      'Your account has been deleted',
    );
  });

  it('still leaves when signing out of the removed account fails', async () => {
    vi.mocked(signOut).mockRejectedValueOnce(new Error('no session'));
    const { history } = await renderAt('/settings/delete-account');
    const code = await openCodeStep();

    fireEvent.change(code, { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete forever' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/sign-in');
    });
  });

  it('rejects an incomplete code without calling the backend', async () => {
    await renderAt('/settings/delete-account');
    const code = await openCodeStep();

    fireEvent.change(code, { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete forever' }));

    await waitFor(() => {
      expect(screen.getByLabelText('Confirmation code')).toBeTruthy();
    });
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it('keeps the user on the page and explains a wrong code', async () => {
    vi.mocked(deleteAccount).mockRejectedValue(
      new ApiError(400, 'DELETION_CODE_INVALID', 'The code is wrong'),
    );
    const { history } = await renderAt('/settings/delete-account');
    const code = await openCodeStep();

    fireEvent.change(code, { target: { value: '000000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete forever' }));

    await waitFor(() => {
      expect(toastSpies.error).toHaveBeenCalledWith(
        'The code is wrong. Please check it and try again.',
      );
    });
    expect(history.location.pathname).toBe('/settings/delete-account');
    expect(signOut).not.toHaveBeenCalled();
  });

  it('tells the user to retry when the erasure fails half-way', async () => {
    vi.mocked(deleteAccount).mockRejectedValue(
      new ApiError(502, 'ACCOUNT_DELETION_FAILED', 'Deletion failed'),
    );
    await renderAt('/settings/delete-account');
    const code = await openCodeStep();

    fireEvent.change(code, { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete forever' }));

    await waitFor(() => {
      expect(toastSpies.error).toHaveBeenCalledWith(
        'We could not delete everything. Please try again with the same code.',
      );
    });
  });

  it('stays on the first step when the email cannot be sent', async () => {
    vi.mocked(requestDeletionCode).mockRejectedValue(
      new ApiError(502, 'MAIL_DELIVERY_FAILED', 'Mail failed'),
    );
    await renderAt('/settings/delete-account');

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Send a code to ada@example.com',
      }),
    );

    await waitFor(() => {
      expect(toastSpies.error).toHaveBeenCalledWith(
        'We could not send the email. Please try again.',
      );
    });
    expect(screen.queryByLabelText('Confirmation code')).toBeNull();
  });

  it('cancel returns to settings without deleting anything', async () => {
    const { history } = await renderAt('/settings/delete-account');
    await openCodeStep();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    await waitFor(() => {
      expect(history.location.pathname).toBe('/settings');
    });
    expect(deleteAccount).not.toHaveBeenCalled();
  });
});
