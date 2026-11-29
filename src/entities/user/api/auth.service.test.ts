import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthError } from '@/entities/user/api/auth-error';
import {
  checkPasswordResetCode,
  requestPasswordReset,
  resendVerificationCode,
  resetPassword,
  signInWithEmail,
  signOut,
  signUpWithEmail,
  verifyEmailCode,
} from '@/entities/user/api/auth.service';
import { rememberMailLanguage } from '@/entities/user/api/mail-language.service';

const auth = vi.hoisted(() => ({
  signInEmail: vi.fn(),
  signUpEmail: vi.fn(),
  signOut: vi.fn(),
  verifyEmail: vi.fn(),
  sendVerificationOtp: vi.fn(),
  checkVerificationOtp: vi.fn(),
  resetPassword: vi.fn(),
  forgetPassword: vi.fn(),
}));

vi.mock('@/entities/user/api/mail-language.service', () => ({
  rememberMailLanguage: vi.fn(() => Promise.resolve()),
}));

vi.mock('@/shared/lib/client-env', () => ({
  neonAuthUrl: () => 'https://auth.example.test/neondb/auth',
}));

vi.mock('@neon/neon-js/auth/vanilla/adapters', () => ({
  BetterAuthVanillaAdapter: () => ({}),
}));

vi.mock('@neon/neon-js/auth', () => ({
  createInternalNeonAuth: () => ({
    adapter: {
      signIn: { email: auth.signInEmail, social: vi.fn() },
      signUp: { email: auth.signUpEmail },
      signOut: auth.signOut,
      getSession: vi.fn(),
      emailOtp: {
        verifyEmail: auth.verifyEmail,
        sendVerificationOtp: auth.sendVerificationOtp,
        checkVerificationOtp: auth.checkVerificationOtp,
        resetPassword: auth.resetPassword,
      },
      forgetPassword: { emailOtp: auth.forgetPassword },
    },
    getJWTToken: vi.fn(),
  }),
}));

const credentials = { email: 'a@b.co', password: 'wrong-password' };

async function authCode(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
  } catch (error) {
    if (error instanceof AuthError) {
      return error.code;
    }
    throw error;
  }
  throw new Error('expected an auth error');
}

describe('auth.service', () => {
  beforeEach(() => {
    auth.signInEmail.mockReset();
    auth.signUpEmail.mockReset();
    auth.signOut.mockReset();
    auth.verifyEmail.mockReset();
    auth.sendVerificationOtp.mockReset();
    auth.checkVerificationOtp.mockReset();
    auth.resetPassword.mockReset();
    auth.forgetPassword.mockReset();
    vi.mocked(rememberMailLanguage).mockClear();
  });

  it('maps a returned invalid-password body to invalid credentials', async () => {
    auth.signInEmail.mockResolvedValue({
      data: null,
      error: {
        code: 'INVALID_EMAIL_OR_PASSWORD',
        status: 401,
        message: 'Invalid email or password',
      },
    });

    await expect(authCode(() => signInWithEmail(credentials))).resolves.toBe(
      'invalidCredentials',
    );
  });

  it('maps a thrown invalid-password error to invalid credentials', async () => {
    auth.signInEmail.mockRejectedValue({
      status: 401,
      code: 'invalid_credentials',
      message: 'Invalid email or password',
      error: {
        code: 'INVALID_EMAIL_OR_PASSWORD',
        message: 'Invalid email or password',
        status: 401,
      },
    });

    await expect(authCode(() => signInWithEmail(credentials))).resolves.toBe(
      'invalidCredentials',
    );
  });

  it('maps a thrown 401 without a code to invalid credentials', async () => {
    auth.signInEmail.mockRejectedValue({ status: 401 });

    await expect(authCode(() => signInWithEmail(credentials))).resolves.toBe(
      'invalidCredentials',
    );
  });

  it('maps a fetch failure to a network error', async () => {
    auth.signInEmail.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(authCode(() => signInWithEmail(credentials))).resolves.toBe(
      'network',
    );
  });

  it('maps a server failure to a generic error', async () => {
    auth.signInEmail.mockRejectedValue({ status: 500 });

    await expect(authCode(() => signInWithEmail(credentials))).resolves.toBe(
      'generic',
    );
  });

  it('maps a thrown taken-email error on sign-up', async () => {
    auth.signUpEmail.mockRejectedValue({
      status: 409,
      code: 'user_already_exists',
      error: { code: 'USER_ALREADY_EXISTS', status: 409 },
    });

    await expect(
      authCode(() => signUpWithEmail({ ...credentials, username: 'ada' })),
    ).resolves.toBe('emailTaken');
  });

  it('maps a thrown short-password error on sign-up', async () => {
    auth.signUpEmail.mockRejectedValue({
      status: 400,
      code: 'weak_password',
      error: { code: 'PASSWORD_TOO_SHORT', status: 400 },
    });

    await expect(
      authCode(() => signUpWithEmail({ ...credentials, username: 'ada' })),
    ).resolves.toBe('passwordTooShort');
  });

  it('maps sign-out failures without calling them network errors', async () => {
    auth.signOut.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(authCode(() => signOut())).resolves.toBe('network');

    auth.signOut.mockRejectedValueOnce({ status: 500 });
    await expect(authCode(() => signOut())).resolves.toBe('generic');

    auth.signOut.mockRejectedValueOnce(new Error('boom'));
    await expect(authCode(() => signOut())).resolves.toBe('generic');
  });
  it('sends the user to the code screen when sign-up gives no session', async () => {
    auth.signUpEmail.mockResolvedValue({
      data: { token: null, user: { emailVerified: false } },
      error: null,
    });

    await expect(
      signUpWithEmail({ ...credentials, username: 'ada' }),
    ).resolves.toBe('verifyEmail');
    expect(rememberMailLanguage).toHaveBeenCalledWith('a@b.co');
  });

  it('signs the user in when sign-up already gives a session', async () => {
    auth.signUpEmail.mockResolvedValue({
      data: { token: 'jwt', user: { emailVerified: false } },
      error: null,
    });

    await expect(
      signUpWithEmail({ ...credentials, username: 'ada' }),
    ).resolves.toBe('signedIn');
  });

  it('maps an unverified email on sign-in', async () => {
    auth.signInEmail.mockResolvedValue({
      data: null,
      error: { code: 'EMAIL_NOT_VERIFIED', status: 403, message: 'x' },
    });

    await expect(authCode(() => signInWithEmail(credentials))).resolves.toBe(
      'emailNotVerified',
    );
  });

  it('verifies the email with the code', async () => {
    auth.verifyEmail.mockResolvedValue({ data: { status: true }, error: null });

    await verifyEmailCode({ email: 'a@b.co', code: '123456' });

    expect(auth.verifyEmail).toHaveBeenCalledWith({
      email: 'a@b.co',
      otp: '123456',
    });
  });

  it.each([
    ['INVALID_OTP', 'invalidCode'],
    ['OTP_EXPIRED', 'codeExpired'],
    ['TOO_MANY_ATTEMPTS', 'tooManyAttempts'],
  ])('maps %s on a wrong code to %s', async (code, expected) => {
    auth.verifyEmail.mockResolvedValue({
      data: null,
      error: { code, status: 400, message: 'x' },
    });

    await expect(
      authCode(() => verifyEmailCode({ email: 'a@b.co', code: '000000' })),
    ).resolves.toBe(expected);
  });

  it('asks for a new verification code in the current language', async () => {
    auth.sendVerificationOtp.mockResolvedValue({ data: {}, error: null });

    await resendVerificationCode('a@b.co');

    expect(rememberMailLanguage).toHaveBeenCalledWith('a@b.co');
    expect(auth.sendVerificationOtp).toHaveBeenCalledWith({
      email: 'a@b.co',
      type: 'email-verification',
    });
  });

  it('requests a password reset code', async () => {
    auth.forgetPassword.mockResolvedValue({ data: {}, error: null });

    await requestPasswordReset('a@b.co');

    expect(rememberMailLanguage).toHaveBeenCalledWith('a@b.co');
    expect(auth.forgetPassword).toHaveBeenCalledWith({ email: 'a@b.co' });
  });

  it('checks the reset code without using it', async () => {
    auth.checkVerificationOtp.mockResolvedValue({
      data: { success: true },
      error: null,
    });

    await checkPasswordResetCode({ email: 'a@b.co', code: '123456' });

    expect(auth.checkVerificationOtp).toHaveBeenCalledWith({
      email: 'a@b.co',
      otp: '123456',
      type: 'forget-password',
    });
    expect(auth.resetPassword).not.toHaveBeenCalled();
  });

  it('sets the new password with the code', async () => {
    auth.resetPassword.mockResolvedValue({ data: {}, error: null });

    await resetPassword({
      email: 'a@b.co',
      code: '123456',
      password: 'new-password',
    });

    expect(auth.resetPassword).toHaveBeenCalledWith({
      email: 'a@b.co',
      otp: '123456',
      password: 'new-password',
    });
  });

  it('maps an expired reset code', async () => {
    auth.resetPassword.mockResolvedValue({
      data: null,
      error: { code: 'OTP_EXPIRED', status: 400, message: 'x' },
    });

    await expect(
      authCode(() =>
        resetPassword({
          email: 'a@b.co',
          code: '123456',
          password: 'new-password',
        }),
      ),
    ).resolves.toBe('codeExpired');
  });
});
