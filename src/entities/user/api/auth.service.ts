import { createInternalNeonAuth } from '@neon/neon-js/auth';
import {
  BetterAuthVanillaAdapter,
  type BetterAuthVanillaAdapterInstance,
} from '@neon/neon-js/auth/vanilla/adapters';
import { neonAuthUrl } from '@/shared/lib/client-env';
import { rememberMailLanguage } from '@/entities/user/api/mail-language.service';
import {
  AuthError,
  toAuthError,
  type AuthErrorCode,
} from '@/entities/user/api/auth-error';

export interface AuthSession {
  email: string;
}

type AuthNeon = ReturnType<
  typeof createInternalNeonAuth<BetterAuthVanillaAdapterInstance>
>;
type AuthClient = AuthNeon['adapter'];

let neonAuth: AuthNeon | undefined;

function getNeonAuth(): AuthNeon {
  neonAuth ??= createInternalNeonAuth(neonAuthUrl(), {
    adapter: BetterAuthVanillaAdapter({
      fetchOptions: { credentials: 'include' },
    }),
  });
  return neonAuth;
}

function getClient(): AuthClient {
  return getNeonAuth().adapter;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isAbort(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

type AuthFallback = AuthErrorCode | ((error: unknown) => AuthErrorCode);

function httpStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  if ('status' in error && typeof error.status === 'number') {
    return error.status;
  }
  if ('statusCode' in error && typeof error.statusCode === 'number') {
    return error.statusCode;
  }
  return undefined;
}

function signInFallback(error: unknown): AuthErrorCode {
  const status = httpStatus(error);
  if (status !== undefined && status >= 400 && status < 500) {
    return 'invalidCredentials';
  }
  return 'generic';
}

async function call<T>(
  run: () => Promise<T>,
  fallback: AuthFallback,
): Promise<T> {
  try {
    return await run();
  } catch (error) {
    const code = typeof fallback === 'function' ? fallback(error) : fallback;
    throw toAuthError(error, code);
  }
}

interface OtpOutcome {
  error?: unknown;
}

function assertOk(result: OtpOutcome, fallback: AuthErrorCode): void {
  if (result.error) {
    throw toAuthError(result.error, fallback);
  }
}

interface EmailOtpApi {
  verifyEmail(input: { email: string; otp: string }): Promise<OtpOutcome>;
  sendVerificationOtp(input: {
    email: string;
    type: 'email-verification';
  }): Promise<OtpOutcome>;
  checkVerificationOtp(input: {
    email: string;
    otp: string;
    type: 'forget-password';
  }): Promise<OtpOutcome>;
  resetPassword(input: {
    email: string;
    otp: string;
    password: string;
  }): Promise<OtpOutcome>;
}

interface ForgetPasswordApi {
  emailOtp(input: { email: string }): Promise<OtpOutcome>;
}

function hasMethods(value: unknown, names: readonly string[]): boolean {
  const objectLike =
    typeof value === 'function' ||
    (typeof value === 'object' && value !== null);
  return (
    objectLike &&
    names.every((name) => typeof Reflect.get(value, name) === 'function')
  );
}

function isEmailOtpApi(value: unknown): value is EmailOtpApi {
  return hasMethods(value, [
    'verifyEmail',
    'sendVerificationOtp',
    'checkVerificationOtp',
    'resetPassword',
  ]);
}

function isForgetPasswordApi(value: unknown): value is ForgetPasswordApi {
  return hasMethods(value, ['emailOtp']);
}

function emailOtpApi(): EmailOtpApi {
  const api: unknown = Reflect.get(getClient(), 'emailOtp');
  if (!isEmailOtpApi(api)) {
    throw new AuthError('generic');
  }
  return api;
}

function forgetPasswordApi(): ForgetPasswordApi {
  const api: unknown = Reflect.get(getClient(), 'forgetPassword');
  if (!isForgetPasswordApi(api)) {
    throw new AuthError('generic');
  }
  return api;
}

export type SignUpOutcome = 'signedIn' | 'verifyEmail';

export async function signUpWithEmail(input: {
  email: string;
  password: string;
  username: string;
}): Promise<SignUpOutcome> {
  return call(async () => {
    await rememberMailLanguage(input.email);
    const result = await getClient().signUp.email({
      email: input.email,
      password: input.password,
      name: input.username,
    });
    if (result.error) {
      throw toAuthError(result.error, 'generic');
    }
    return result.data.token ? 'signedIn' : 'verifyEmail';
  }, 'generic');
}

export async function signInWithEmail(input: {
  email: string;
  password: string;
}): Promise<void> {
  await call(async () => {
    const result = await getClient().signIn.email({
      email: input.email,
      password: input.password,
    });
    if (result.error) {
      throw toAuthError(result.error, 'invalidCredentials');
    }
  }, signInFallback);
}

export async function verifyEmailCode(input: {
  email: string;
  code: string;
}): Promise<void> {
  await call(async () => {
    assertOk(
      await emailOtpApi().verifyEmail({
        email: input.email,
        otp: input.code,
      }),
      'invalidCode',
    );
  }, 'generic');
}

export async function resendVerificationCode(email: string): Promise<void> {
  await call(async () => {
    await rememberMailLanguage(email);
    assertOk(
      await emailOtpApi().sendVerificationOtp({
        email,
        type: 'email-verification',
      }),
      'generic',
    );
  }, 'generic');
}

export async function requestPasswordReset(email: string): Promise<void> {
  await call(async () => {
    await rememberMailLanguage(email);
    assertOk(await forgetPasswordApi().emailOtp({ email }), 'generic');
  }, 'generic');
}

export async function checkPasswordResetCode(input: {
  email: string;
  code: string;
}): Promise<void> {
  await call(async () => {
    assertOk(
      await emailOtpApi().checkVerificationOtp({
        email: input.email,
        otp: input.code,
        type: 'forget-password',
      }),
      'invalidCode',
    );
  }, 'generic');
}

export async function resetPassword(input: {
  email: string;
  code: string;
  password: string;
}): Promise<void> {
  await call(async () => {
    assertOk(
      await emailOtpApi().resetPassword({
        email: input.email,
        otp: input.code,
        password: input.password,
      }),
      'invalidCode',
    );
  }, 'generic');
}

export async function signInWithGoogle(): Promise<void> {
  const callbackURL = `${window.location.origin}/auth/callback`;
  try {
    const result = await getClient().signIn.social({
      provider: 'google',
      callbackURL,
      newUserCallbackURL: callbackURL,
      errorCallbackURL: `${window.location.origin}/sign-in`,
      disableRedirect: true,
    });
    if (result.error) {
      throw toAuthError(result.error, 'googleFailed');
    }
    const url = isRecord(result.data) ? result.data.url : undefined;
    if (typeof url !== 'string' || url.length === 0) {
      throw new AuthError('googleFailed');
    }
    window.location.assign(url);
  } catch (error) {
    if (isAbort(error)) {
      return;
    }
    throw toAuthError(error, 'googleFailed');
  }
}

export async function signOut(): Promise<void> {
  await call(async () => {
    const result = await getClient().signOut();
    if (result.error) {
      throw toAuthError(result.error, 'generic');
    }
  }, 'generic');
}

export async function getSession(): Promise<AuthSession | null> {
  try {
    const result = await getClient().getSession();
    const email = result.data?.user.email;
    if (result.error || typeof email !== 'string' || email.length === 0) {
      return null;
    }
    return { email };
  } catch {
    return null;
  }
}

function normalizeJwt(token: string | null): string | null {
  return token !== null && token.split('.').length === 3 ? token : null;
}

async function readToken(): Promise<string | null> {
  try {
    return normalizeJwt(await getNeonAuth().getJWTToken());
  } catch {
    return null;
  }
}

export function getAccessToken(): Promise<string | null> {
  return readToken().catch(() => null);
}

export function refreshAccessToken(): Promise<string | null> {
  return readToken().catch(() => null);
}
