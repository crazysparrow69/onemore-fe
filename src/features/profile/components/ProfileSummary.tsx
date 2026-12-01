import { useTranslation } from 'react-i18next';
import { CountLink } from '@/features/profile/components/CountLink';
import { type Profile, UserAvatar } from '@/entities/profile';
import { Text } from '@/shared/ui';

function ProfileSummary({ profile }: { profile: Profile }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <UserAvatar user={profile} size="lg" />
        <dl className="grid flex-1 grid-cols-3 text-center">
          <div className="flex flex-col-reverse">
            <Text as="dt" size="xs" tone="muted">
              {t('profile.counts.posts')}
            </Text>
            <Text as="dd" size="lg" weight="semibold" numeric>
              {profile.postsCount}
            </Text>
          </div>
          <CountLink
            profile={profile}
            kind="followers"
            label={t('profile.counts.followers')}
            count={profile.followersCount}
          />
          <CountLink
            profile={profile}
            kind="following"
            label={t('profile.counts.following')}
            count={profile.followingCount}
          />
        </dl>
      </div>
      <div className="flex flex-col">
        <Text weight="semibold" className="break-words">
          {profile.name ?? profile.nickname}
        </Text>
        <Text size="sm" tone="muted">
          @{profile.nickname}
          {profile.followsMe ? ` · ${t('profile.followsYou')}` : ''}
        </Text>
        {profile.bio ? (
          <Text size="sm" className="mt-1 break-words whitespace-pre-wrap">
            {profile.bio}
          </Text>
        ) : null}
      </div>
    </div>
  );
}

export { ProfileSummary };
