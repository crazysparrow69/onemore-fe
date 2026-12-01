import { useTranslation } from 'react-i18next';
import {
  type Profile,
  type UserCard,
  UserList,
  useRemoveFollower,
  useSocialErrorToast,
  useUserList,
} from '@/entities/profile';
import { Button, Text } from '@/shared/ui';

function FollowList({
  profile,
  kind,
}: {
  profile: Profile;
  kind: 'followers' | 'following';
}) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const list = useUserList({ kind, userId: profile.id });
  const remove = useRemoveFollower();

  const removeButton = (user: UserCard) => (
    <Button
      type="button"
      size="control"
      variant="secondary"
      disabled={remove.isPending}
      onClick={() => {
        remove.mutate(user.id, { onError: showError });
      }}
    >
      {t('people.remove')}
    </Button>
  );

  return (
    <UserList
      query={list}
      empty={<Text tone="muted">{t('people.empty')}</Text>}
      actions={profile.isMe && kind === 'followers' ? removeButton : undefined}
    />
  );
}

export { FollowList };
