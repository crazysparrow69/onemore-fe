import { getRouteApi } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { OwnProfile } from '@/features/profile/components/OwnProfile';
import { OtherProfile } from '@/features/profile/components/OtherProfile';
import { useProfile } from '@/entities/profile';
import { hasErrorCode } from '@/shared/api';
import { ErrorState, ScreenHeader, Skeleton, Text } from '@/shared/ui';

const route = getRouteApi('/u/$nickname');

function UserProfilePage() {
  const { t } = useTranslation();
  const { nickname } = route.useParams();
  const profile = useProfile(nickname);

  function renderBody() {
    if (hasErrorCode(profile.error, 'USER_NOT_FOUND')) {
      return <Text tone="muted">{t('profile.notFound')}</Text>;
    }
    if (profile.isError) {
      return (
        <ErrorState
          onRetry={() => {
            void profile.refetch();
          }}
        />
      );
    }
    if (!profile.data) {
      return <Skeleton className="h-40 w-full rounded-xl" aria-hidden />;
    }
    return profile.data.isMe ? (
      <OwnProfile nickname={nickname} />
    ) : (
      <OtherProfile profile={profile.data} />
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-5 px-4 pt-4 pb-8">
      <ScreenHeader title={nickname} />
      {renderBody()}
    </main>
  );
}

export { UserProfilePage };
