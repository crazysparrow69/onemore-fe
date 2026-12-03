import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { SocialBlockedNotice } from '@/entities/profile';
import { useCurrentUser } from '@/entities/user';
import { Button, ScreenHeader } from '@/shared/ui';

function SocialBlockedPage() {
  const { t } = useTranslation();
  const user = useCurrentUser();

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t('social.blocked.screenTitle')} />
      <SocialBlockedNotice reason={user.data?.blockReason ?? null} />
      <Button asChild variant="secondary">
        <Link to="/">{t('social.blocked.home')}</Link>
      </Button>
      <Button asChild variant="secondary">
        <Link to="/settings">{t('settings.title')}</Link>
      </Button>
    </main>
  );
}

export { SocialBlockedPage };
