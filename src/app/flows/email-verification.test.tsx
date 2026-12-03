import { QueryClient } from '@tanstack/react-query';
import { createMemoryHistory } from '@tanstack/react-router';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { createAppRouter } from '@/app/router';
import { AuthError } from '@/entities/user/api/auth-error';
import {
  checkPasswordResetCode,
  getSession,
  requestPasswordReset,
  resendVerificationCode,
  resetPassword,
  signInWithEmail,
  signUpWithEmail,
  verifyEmailCode,
} from '@/entities/user/api/auth.service';
import {
  fetchCurrentUser,
  type CurrentUser,
} from '@/entities/user/api/current-user.service';
import { i18n } from '@/shared/i18n';

vi.mock('@/entities/user/api/auth.service', () => ({
  getSession: vi.fn(() => Promise.resolve(null)),
  signInWithEmail: vi.fn(() => Promise.resolve()),
  signUpWithEmail: vi.fn(() => Promise.resolve('verifyEmail')),
  signInWithGoogle: vi.fn(() => Promise.resolve()),
  signOut: vi.fn(() => Promise.resolve()),
  getAccessToken: vi.fn(() => Promise.resolve(null)),
  refreshAccessToken: vi.fn(() => Promise.resolve(null)),
  verifyEmailCode: vi.fn(() => Promise.resolve()),
  resendVerificationCode: vi.fn(() => Promise.resolve()),
  requestPasswordReset: vi.fn(() => Promise.resolve()),
  checkPasswordResetCode: vi.fn(() => Promise.resolve()),
  resetPassword: vi.fn(() => Promise.resolve()),
}));

vi.mock('@/entities/user/api/current-user.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/user/api/current-user.service')
  >()),
  fetchCurrentUser: vi.fn(),
}));

const account: CurrentUser = {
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
  const appRouter = createAppRouter(history, client);
  await appRouter.load();
  render(<App router={appRouter} queryClient={client} />);
  return appRouter;
}

function input(selector: string): HTMLInputElement {
  const element = document.querySelector(selector);
  if (!(element instanceof HTMLInputElement)) {
    throw new Error(`Missing input ${selector}`);
  }
  return element;
}

function codeInput(): HTMLInputElement {
  return input('input[autocomplete="one-time-code"]');
}

function submitButton(): HTMLButtonElement {
  const element = document.querySelector('button[type="submit"]');
  if (!(element instanceof HTMLButtonElement)) {
    throw new Error('Missing submit button');
  }
  return element;
}

function buttonByText(text: string): HTMLButtonElement {
  const found = Array.from(document.querySelectorAll('button')).find((button) =>
    button.textContent.includes(text),
  );
  if (!found) {
    throw new Error(`Missing button ${text}`);
  }
  return found;
}

async function typeCode(value: string) {
  await waitFor(() => {
    expect(codeInput()).toBeInstanceOf(HTMLInputElement);
  });
  fireEvent.change(codeInput(), { target: { value } });
}

describe('email confirmation and password reset', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    vi.mocked(getSession).mockResolvedValue(null);
    vi.mocked(signUpWithEmail).mockResolvedValue('verifyEmail');
    vi.mocked(verifyEmailCode).mockReset().mockResolvedValue();
    vi.mocked(resendVerificationCode).mockReset().mockResolvedValue();
    vi.mocked(requestPasswordReset).mockReset().mockResolvedValue();
    vi.mocked(checkPasswordResetCode).mockReset().mockResolvedValue();
    vi.mocked(resetPassword).mockReset().mockResolvedValue();
    vi.mocked(signInWithEmail).mockReset().mockResolvedValue();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('sign-up', () => {
    it('opens the code screen for the typed address instead of the app', async () => {
      const router = await renderAt('/sign-up');
      await waitFor(() => {
        expect(input('input[autocomplete="username"]')).toBeInstanceOf(
          HTMLInputElement,
        );
      });

      fireEvent.change(input('input[type="email"]'), {
        target: { value: 'a@b.co' },
      });
      fireEvent.change(input('input[type="password"]'), {
        target: { value: 'longpassword' },
      });
      fireEvent.change(input('input[autocomplete="username"]'), {
        target: { value: 'ada' },
      });
      fireEvent.click(submitButton());

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/verify-email');
      });
      expect(router.state.location.search).toEqual({ email: 'a@b.co' });
      await waitFor(() => {
        expect(document.body.textContent).toContain('a@b.co');
      });
    });
  });

  describe('sign-in', () => {
    it('moves an unconfirmed user to the code screen', async () => {
      vi.mocked(signInWithEmail).mockRejectedValue(
        new AuthError('emailNotVerified'),
      );
      const router = await renderAt('/sign-in');
      await waitFor(() => {
        expect(input('input[type="email"]')).toBeInstanceOf(HTMLInputElement);
      });

      fireEvent.change(input('input[type="email"]'), {
        target: { value: 'a@b.co' },
      });
      fireEvent.change(input('input[type="password"]'), {
        target: { value: 'longpassword' },
      });
      fireEvent.click(submitButton());

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/verify-email');
      });
      expect(router.state.location.search).toEqual({ email: 'a@b.co' });
    });

    it('links to the password reset', async () => {
      await renderAt('/sign-in');
      await waitFor(() => {
        expect(
          document.querySelector('a[href="/forgot-password"]'),
        ).toBeTruthy();
      });
    });
  });

  describe('code screen', () => {
    it('sends the code as soon as the sixth digit is typed', async () => {
      await renderAt('/verify-email?email=a%40b.co');

      await typeCode('123456');

      await waitFor(() => {
        expect(verifyEmailCode).toHaveBeenCalledWith(
          { email: 'a@b.co', code: '123456' },
          expect.anything(),
        );
      });
    });

    it('keeps only digits and waits for all six', async () => {
      await renderAt('/verify-email?email=a%40b.co');

      await typeCode('12a-34');

      expect(codeInput().value).toBe('1234');
      expect(verifyEmailCode).not.toHaveBeenCalled();
    });

    it('rejects a short code on submit and shows the error', async () => {
      await renderAt('/verify-email?email=a%40b.co');
      await typeCode('123');

      fireEvent.click(submitButton());

      await waitFor(() => {
        expect(codeInput().getAttribute('aria-invalid')).toBe('true');
      });
      expect(verifyEmailCode).not.toHaveBeenCalled();
    });

    it('stays on the screen and toasts when the code is wrong', async () => {
      vi.mocked(verifyEmailCode).mockRejectedValue(
        new AuthError('invalidCode'),
      );
      const router = await renderAt('/verify-email?email=a%40b.co');

      await typeCode('000000');

      await waitFor(() => {
        expect(document.querySelector('[data-sonner-toast]')).toBeTruthy();
      });
      expect(router.state.location.pathname).toBe('/verify-email');
    });

    it('leaves for the sign-in screen when no session follows the confirmation', async () => {
      const router = await renderAt('/verify-email?email=a%40b.co');

      await typeCode('123456');

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/sign-in');
      });
    });

    it('sends the user back to sign-in when the address is missing', async () => {
      const router = await renderAt('/verify-email');

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/sign-in');
      });
    });

    it('lets the user ask for a new code only after a pause', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      await renderAt('/verify-email?email=a%40b.co');
      await waitFor(() => {
        expect(buttonByText('Send again in 60 s').disabled).toBe(true);
      });

      await act(async () => {
        await vi.advanceTimersByTimeAsync(60_000);
      });

      const resend = buttonByText('Send the code again');
      expect(resend.disabled).toBe(false);
      fireEvent.click(resend);
      await waitFor(() => {
        expect(resendVerificationCode).toHaveBeenCalledWith(
          'a@b.co',
          expect.anything(),
        );
      });
      expect(buttonByText('Send again in 60 s').disabled).toBe(true);
    });
  });

  describe('password reset', () => {
    it('asks for the code and moves to the code screen', async () => {
      const router = await renderAt('/forgot-password');
      await waitFor(() => {
        expect(input('input[type="email"]')).toBeInstanceOf(HTMLInputElement);
      });

      fireEvent.change(input('input[type="email"]'), {
        target: { value: 'a@b.co' },
      });
      fireEvent.click(submitButton());

      await waitFor(() => {
        expect(requestPasswordReset).toHaveBeenCalledWith(
          'a@b.co',
          expect.anything(),
        );
        expect(router.state.location.pathname).toBe('/reset-password');
      });
      expect(router.state.location.search).toEqual({ email: 'a@b.co' });
    });

    it('does not ask without a valid address', async () => {
      await renderAt('/forgot-password');
      await waitFor(() => {
        expect(input('input[type="email"]')).toBeInstanceOf(HTMLInputElement);
      });

      fireEvent.change(input('input[type="email"]'), {
        target: { value: 'nope' },
      });
      fireEvent.click(submitButton());

      await waitFor(() => {
        expect(input('input[type="email"]').getAttribute('aria-invalid')).toBe(
          'true',
        );
      });
      expect(requestPasswordReset).not.toHaveBeenCalled();
    });

    it('checks the code first, then sets the password and signs in', async () => {
      await renderAt('/reset-password?email=a%40b.co');

      await typeCode('123456');

      await waitFor(() => {
        expect(checkPasswordResetCode).toHaveBeenCalledWith(
          { email: 'a@b.co', code: '123456' },
          expect.anything(),
        );
      });
      await waitFor(() => {
        expect(input('input[autocomplete="new-password"]')).toBeInstanceOf(
          HTMLInputElement,
        );
      });
      expect(resetPassword).not.toHaveBeenCalled();

      fireEvent.change(input('input[autocomplete="new-password"]'), {
        target: { value: 'brand-new-password' },
      });
      fireEvent.click(submitButton());

      await waitFor(() => {
        expect(resetPassword).toHaveBeenCalledWith({
          email: 'a@b.co',
          code: '123456',
          password: 'brand-new-password',
        });
        expect(signInWithEmail).toHaveBeenCalledWith({
          email: 'a@b.co',
          password: 'brand-new-password',
        });
      });
    });

    it('stays on the code step while the code is wrong', async () => {
      vi.mocked(checkPasswordResetCode).mockRejectedValue(
        new AuthError('invalidCode'),
      );
      await renderAt('/reset-password?email=a%40b.co');

      await typeCode('000000');

      await waitFor(() => {
        expect(document.querySelector('[data-sonner-toast]')).toBeTruthy();
      });
      expect(
        document.querySelector('input[autocomplete="new-password"]'),
      ).toBeNull();
    });

    it('returns to the code step when the code expires before saving', async () => {
      vi.mocked(resetPassword).mockRejectedValue(new AuthError('codeExpired'));
      await renderAt('/reset-password?email=a%40b.co');
      await typeCode('123456');
      await waitFor(() => {
        expect(input('input[autocomplete="new-password"]')).toBeInstanceOf(
          HTMLInputElement,
        );
      });

      fireEvent.change(input('input[autocomplete="new-password"]'), {
        target: { value: 'brand-new-password' },
      });
      fireEvent.click(submitButton());

      await waitFor(() => {
        expect(codeInput()).toBeInstanceOf(HTMLInputElement);
      });
      expect(signInWithEmail).not.toHaveBeenCalled();
    });

    it('sends the user to the start when the address is missing', async () => {
      const router = await renderAt('/reset-password');

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/forgot-password');
      });
    });
  });

  describe('settings', () => {
    it('sends a code to the account address and opens the code screen', async () => {
      vi.mocked(getSession).mockResolvedValue({ email: account.email });
      vi.mocked(fetchCurrentUser).mockResolvedValue(account);
      const router = await renderAt('/settings');
      await waitFor(() => {
        expect(buttonByText('Change password')).toBeInstanceOf(
          HTMLButtonElement,
        );
      });

      fireEvent.click(buttonByText('Change password'));

      await waitFor(() => {
        expect(requestPasswordReset).toHaveBeenCalledWith(
          account.email,
          expect.anything(),
        );
        expect(router.state.location.pathname).toBe('/reset-password');
      });
      expect(router.state.location.search).toEqual({ email: account.email });
    });
  });
});
