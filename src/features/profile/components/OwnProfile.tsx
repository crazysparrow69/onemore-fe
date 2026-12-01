import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { OwnShortcuts } from '@/features/profile/components/OwnShortcuts';
import { ProfileSummary } from '@/features/profile/components/ProfileSummary';
import { ProfileTabs } from '@/features/profile/components/ProfileTabs';
import { UserPostList } from '@/entities/post';
import { useProfile } from '@/entities/profile';
import { WorkoutHistoryList } from '@/entities/training';
import { Button, ErrorState, Skeleton, Text } from '@/shared/ui';

function OwnProfile({ nickname }: { nickname: string }) {
  const { t } = useTranslation();
  const profile = useProfile(nickname);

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

  return (
    <>
      <ProfileSummary profile={profile.data} />
      {profile.data.followRequestsCount > 0 ? (
        <Button asChild variant="secondary">
          <Link to="/people/requests">
            {t('people.requestsCount', {
              count: profile.data.followRequestsCount,
            })}
          </Link>
        </Button>
      ) : null}
      <OwnShortcuts />
      <ProfileTabs
        posts={
          <UserPostList
            userId={profile.data.id}
            empty={
              <div className="flex flex-col items-start gap-3 py-2">
                <Text tone="muted">{t('posts.emptyOwn')}</Text>
                <Button asChild>
                  <Link to="/posts/new">{t('posts.new')}</Link>
                </Button>
              </div>
            }
          />
        }
        workouts={<WorkoutHistoryList />}
      />
    </>
  );
}

export { OwnProfile };
