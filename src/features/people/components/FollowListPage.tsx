import { useTranslation } from 'react-i18next';
import { FollowList } from '@/features/people/components/FollowList';
import { useProfile } from '@/entities/profile';
import { ErrorState, ScreenHeader, Skeleton } from '@/shared/ui';

function FollowListPage({
  nickname,
  kind,
}: {
  nickname: string;
  kind: 'followers' | 'following';
}) {
  const { t } = useTranslation();
  const profile = useProfile(nickname);

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t(`profile.counts.${kind}`)} />
      {profile.isPending ? (
        <Skeleton className="h-16 w-full rounded-xl" aria-hidden />
      ) : null}
      {profile.isError ? (
        <ErrorState
          onRetry={() => {
            void profile.refetch();
          }}
        />
      ) : null}
      {profile.data ? <FollowList profile={profile.data} kind={kind} /> : null}
    </main>
  );
}

export { FollowListPage };
