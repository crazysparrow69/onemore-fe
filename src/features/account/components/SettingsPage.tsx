import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { AccountScreen } from '@/features/account/components/AccountScreen';
import { SettingsForm } from '@/features/account/components/SettingsForm';
import {
  useRequestPasswordReset,
  useSignOut,
} from '@/entities/user/api/use-auth';
import { Button } from '@/shared/ui/button';

function SettingsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const signOut = useSignOut();
  const requestReset = useRequestPasswordReset();

  return (
    <AccountScreen title={t('settings.title')}>
      {(user) => (
        <>
          <SettingsForm user={user} />
          <Button
            type="button"
            variant="secondary"
            fullWidth
            loading={requestReset.isPending}
            onClick={() => {
              requestReset.mutate(user.email);
            }}
          >
            {t('settings.changePassword')}
          </Button>
          <Button
            type="button"
            variant="destructive"
            fullWidth
            loading={signOut.isPending}
            onClick={() => {
              signOut.mutate();
            }}
          >
            {t('settings.signOut')}
          </Button>
          <Button
            type="button"
            variant="danger"
            fullWidth
            onClick={() => {
              void navigate({ to: '/settings/delete-account' });
            }}
          >
            {t('settings.deleteAccount')}
          </Button>
        </>
      )}
    </AccountScreen>
  );
}

export { SettingsPage };
