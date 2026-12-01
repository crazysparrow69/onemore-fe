import { useTranslation } from 'react-i18next';
import { ProfileActions } from '@/features/profile/components/ProfileActions';
import { ProfileSummary } from '@/features/profile/components/ProfileSummary';
import { ProfileTabs } from '@/features/profile/components/ProfileTabs';
import { UserPostList } from '@/entities/post';
import type { Profile } from '@/entities/profile';
import { UserWorkoutList } from '@/entities/training';
import { Text } from '@/shared/ui';

function OtherProfile({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const owner = { id: profile.id, nickname: profile.nickname };
  const closedPosts = profile.blockedByMe
    ? t('profile.blocked')
    : t('profile.private');

  return (
    <>
      <ProfileSummary profile={profile} />
      <ProfileActions profile={profile} />
      <ProfileTabs
        posts={
          profile.canViewPosts ? (
            <UserPostList
              userId={profile.id}
              empty={<Text tone="muted">{t('posts.emptyOther')}</Text>}
            />
          ) : (
            <Text tone="muted">{closedPosts}</Text>
          )
        }
        workouts={
          profile.canViewWorkouts ? (
            <UserWorkoutList owner={owner} />
          ) : (
            <Text tone="muted">{t('profile.workoutsClosed')}</Text>
          )
        }
      />
    </>
  );
}

export { OtherProfile };
