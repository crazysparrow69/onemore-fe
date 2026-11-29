import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { apiErrorKey } from '@/shared/api/error';
import { toast } from '@/shared/lib/toast';
import {
  deleteAccount,
  requestDeletionCode,
} from '@/entities/user/api/account-deletion.service';
import { signOut } from '@/entities/user/api/auth.service';

const DELETION_ERROR_KEYS = {
  DELETION_CODE_INVALID: 'settings.delete.errors.invalidCode',
  DELETION_CODE_EXPIRED: 'settings.delete.errors.codeExpired',
  DELETION_CODE_ATTEMPTS_EXCEEDED: 'settings.delete.errors.tooManyAttempts',
  DELETION_CODE_TOO_SOON: 'settings.delete.errors.tooSoon',
  MAIL_DELIVERY_FAILED: 'settings.delete.errors.mailFailed',
  ACCOUNT_DELETION_FAILED: 'settings.delete.errors.failed',
  NETWORK_ERROR: 'settings.delete.errors.network',
} as const;

export function useRequestDeletionCode() {
  const { t } = useTranslation();

  return useMutation({
    mutationFn: () => requestDeletionCode(),
    onSuccess: () => {
      toast.success(t('settings.delete.codeSent'));
    },
    onError: (error) => {
      toast.error(
        t(
          apiErrorKey(
            error,
            DELETION_ERROR_KEYS,
            'settings.delete.errors.generic',
          ),
        ),
      );
    },
  });
}

export function useDeleteAccount() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => deleteAccount(code),
    onSuccess: async () => {
      try {
        await signOut();
      } catch {
        // The sign-in account is already deleted together with its session.
      }
      queryClient.clear();
      toast.success(t('settings.delete.deleted'));
      await navigate({ to: '/sign-in' });
    },
    onError: (error) => {
      toast.error(
        t(
          apiErrorKey(
            error,
            DELETION_ERROR_KEYS,
            'settings.delete.errors.generic',
          ),
        ),
      );
    },
  });
}
