import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { applyLanguage } from '@/shared/i18n/apply-language';
import { toast } from '@/shared/lib/toast';
import {
  isAuthFailure,
  type AuthErrorCode,
} from '@/entities/user/api/auth-error';
import { authKeys } from '@/entities/user/api/auth.keys';
import {
  checkPasswordResetCode,
  getSession,
  requestPasswordReset,
  resendVerificationCode,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signOut,
  signUpWithEmail,
  verifyEmailCode,
} from '@/entities/user/api/auth.service';
import { currentUserQuery } from '@/entities/user/api/current-user.query';

type AuthMessageKey =
  | 'auth.errors.invalidCredentials'
  | 'auth.errors.emailTaken'
  | 'auth.errors.passwordTooShort'
  | 'auth.errors.network'
  | 'auth.errors.googleFailed'
  | 'auth.errors.emailNotVerified'
  | 'auth.errors.invalidCode'
  | 'auth.errors.codeExpired'
  | 'auth.errors.tooManyAttempts'
  | 'auth.errors.generic';

const MESSAGE_KEYS: Record<AuthErrorCode, AuthMessageKey> = {
  invalidCredentials: 'auth.errors.invalidCredentials',
  emailTaken: 'auth.errors.emailTaken',
  passwordTooShort: 'auth.errors.passwordTooShort',
  network: 'auth.errors.network',
  googleFailed: 'auth.errors.googleFailed',
  emailNotVerified: 'auth.errors.emailNotVerified',
  invalidCode: 'auth.errors.invalidCode',
  codeExpired: 'auth.errors.codeExpired',
  tooManyAttempts: 'auth.errors.tooManyAttempts',
  generic: 'auth.errors.generic',
};

function messageKey(error: unknown): AuthMessageKey {
  if (!isAuthFailure(error)) {
    return 'auth.errors.generic';
  }
  return MESSAGE_KEYS[error.code];
}

export function useCurrentUser() {
  const query = useQuery(currentUserQuery);
  const language = query.data?.language;

  useEffect(() => {
    if (language) {
      void applyLanguage(language);
    }
  }, [language]);

  return query;
}

export function useSignUp() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signUpWithEmail,
    onSuccess: async (outcome, variables) => {
      if (outcome === 'verifyEmail') {
        await navigate({
          to: '/verify-email',
          search: { email: variables.email },
        });
        return;
      }
      await queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
      toast.success(t('auth.toast.signedUp'));
      await navigate({ to: '/' });
    },
    onError: (error) => {
      toast.error(t(messageKey(error)));
    },
  });
}

export function useSignIn() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signInWithEmail,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
      toast.success(t('auth.toast.signedIn'));
      await navigate({ to: '/' });
    },
    onError: async (error, variables) => {
      if (isAuthFailure(error) && error.code === 'emailNotVerified') {
        toast.info(t(messageKey(error)));
        await navigate({
          to: '/verify-email',
          search: { email: variables.email },
        });
        return;
      }
      toast.error(t(messageKey(error)));
    },
  });
}

export function useGoogleSignIn() {
  const { t } = useTranslation();

  return useMutation({
    mutationFn: signInWithGoogle,
    onError: (error) => {
      toast.error(t(messageKey(error)));
    },
  });
}

export function useSignOut() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: authKeys.all });
      toast.success(t('auth.toast.signedOut'));
      await navigate({ to: '/sign-in' });
    },
    onError: (error) => {
      toast.error(t(messageKey(error)));
    },
  });
}

export function useVerifyEmail() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: verifyEmailCode,
    onSuccess: async () => {
      toast.success(t('auth.toast.emailVerified'));
      if (await getSession()) {
        await queryClient.invalidateQueries({
          queryKey: authKeys.currentUser(),
        });
        await navigate({ to: '/' });
        return;
      }
      await navigate({ to: '/sign-in' });
    },
    onError: (error) => {
      toast.error(t(messageKey(error)));
    },
  });
}

export function useResendVerification() {
  const { t } = useTranslation();

  return useMutation({
    mutationFn: resendVerificationCode,
    onSuccess: () => {
      toast.success(t('auth.toast.codeSent'));
    },
    onError: (error) => {
      toast.error(t(messageKey(error)));
    },
  });
}

export function useRequestPasswordReset(
  options: { navigateAfter?: boolean } = {},
) {
  const { navigateAfter = true } = options;
  const { t } = useTranslation();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: requestPasswordReset,
    onSuccess: async (_data, email) => {
      if (navigateAfter) {
        await navigate({ to: '/reset-password', search: { email } });
        return;
      }
      toast.success(t('auth.toast.codeSent'));
    },
    onError: (error) => {
      toast.error(t(messageKey(error)));
    },
  });
}

export function useCheckResetCode() {
  const { t } = useTranslation();

  return useMutation({
    mutationFn: checkPasswordResetCode,
    onError: (error) => {
      toast.error(t(messageKey(error)));
    },
  });
}

export function useResetPassword(options: { onCodeRejected: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      email: string;
      code: string;
      password: string;
    }) => {
      await resetPassword(input);
      await signInWithEmail({ email: input.email, password: input.password });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
      toast.success(t('auth.toast.passwordChanged'));
      await navigate({ to: '/' });
    },
    onError: async (error, variables) => {
      if (isAuthFailure(error) && error.code === 'emailNotVerified') {
        await navigate({
          to: '/verify-email',
          search: { email: variables.email },
        });
        return;
      }
      toast.error(t(messageKey(error)));
      if (
        isAuthFailure(error) &&
        (error.code === 'invalidCode' ||
          error.code === 'codeExpired' ||
          error.code === 'tooManyAttempts')
      ) {
        options.onCodeRejected();
      }
    },
  });
}
