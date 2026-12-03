import { Link } from '@tanstack/react-router';
import { Pencil, Search, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OwnIdentity } from '@/features/profile/components/OwnIdentity';
import { OwnProfile } from '@/features/profile/components/OwnProfile';
import { OwnShortcuts } from '@/features/profile/components/OwnShortcuts';
import { NicknameRequired, SocialBlockedNotice } from '@/entities/profile';
import { WorkoutHistoryList } from '@/entities/training';
import { useCurrentUser } from '@/entities/user';
import { ErrorState, IconButton, Skeleton, Text } from '@/shared/ui';

function OwnProfilePage() {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const nickname = user.data?.nickname;
  const blocked = Boolean(user.data?.blockedAt);

  function renderBody() {
    if (user.isPending) {
      return <Skeleton className="h-40 w-full rounded-xl" aria-hidden />;
    }
    if (user.isError) {
      return (
        <ErrorState
          onRetry={() => {
            void user.refetch();
          }}
        />
      );
    }
    if (nickname && !blocked) {
      return <OwnProfile nickname={nickname} />;
    }
    return (
      <>
        <OwnIdentity user={user.data} />
        {blocked ? (
          <SocialBlockedNotice reason={user.data.blockReason} />
        ) : (
          <NicknameRequired />
        )}
        <OwnShortcuts />
        <section className="flex flex-col gap-3">
          <Text as="h2" size="lg" weight="semibold">
            {t('profile.history')}
          </Text>
          <WorkoutHistoryList />
        </section>
      </>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-5 px-4 pt-4 pb-8">
      <header className="flex items-center justify-between gap-3">
        <Text as="h1" size="2xl" weight="semibold" className="min-w-0 truncate">
          {nickname ?? t('profile.title')}
        </Text>
        <div className="flex items-center gap-2">
          <IconButton asChild aria-label={t('people.title')}>
            <Link to="/people">
              <Search aria-hidden />
            </Link>
          </IconButton>
          <IconButton asChild aria-label={t('profile.edit')}>
            <Link to="/profile/edit">
              <Pencil aria-hidden />
            </Link>
          </IconButton>
          <IconButton asChild aria-label={t('settings.title')}>
            <Link to="/settings">
              <Settings aria-hidden />
            </Link>
          </IconButton>
        </div>
      </header>
      {renderBody()}
    </main>
  );
}

export { OwnProfilePage };
