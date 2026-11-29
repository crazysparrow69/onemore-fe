import { type QueryClient } from '@tanstack/react-query';
import { isRedirect, redirect } from '@tanstack/react-router';
import { i18n } from '@/shared/i18n';
import { captureError } from '@/shared/lib/capture-error';
import { toast } from '@/shared/lib/toast';
import { authKeys } from '@/entities/user/api/auth.keys';
import { getSession } from '@/entities/user/api/auth.service';
import { fetchCurrentUser } from '@/entities/user/api/current-user.service';

export async function completeSocialSignIn(
  queryClient: QueryClient,
): Promise<never> {
  try {
    const session = (await getSession()) ?? (await getSession());
    if (!session) {
      toast.error(i18n.t('auth.errors.googleFailed'));
      throw redirect({ to: '/sign-in' });
    }
    await fetchCurrentUser();
    await queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
    toast.success(i18n.t('auth.toast.signedIn'));
    throw redirect({ to: '/' });
  } catch (error) {
    if (isRedirect(error)) {
      throw error;
    }
    captureError(error);
    toast.error(i18n.t('auth.errors.googleFailed'));
    throw redirect({ to: '/sign-in' });
  }
}
