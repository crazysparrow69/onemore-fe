import { Link, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { AccountScreen } from '@/features/account/components/AccountScreen';
import { PrivacySettings } from '@/features/account/components/PrivacySettings';
import { SettingsForm } from '@/features/account/components/SettingsForm';
import { useRequestPasswordReset, useSignOut } from '@/entities/user';
import { Button } from '@/shared/ui';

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
          <PrivacySettings user={user} />
          <div className="flex flex-col gap-4">
            <Button asChild variant="secondary" fullWidth>
              <Link to="/people/requests">{t('people.requests')}</Link>
            </Button>
            <Button asChild variant="secondary" fullWidth>
              <Link to="/people/blocked">{t('people.blocked')}</Link>
            </Button>
            {user.role === 'admin' ? (
              <Button asChild variant="secondary" fullWidth>
                <Link to="/admin">{t('settings.adminPanel')}</Link>
              </Button>
            ) : null}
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
          </div>
        </>
      )}
    </AccountScreen>
  );
}

export { SettingsPage };
