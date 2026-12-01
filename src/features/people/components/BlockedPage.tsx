import { useTranslation } from 'react-i18next';
import {
  useSocialErrorToast,
  useBlock,
  type UserCard,
  UserList,
  useUserList,
} from '@/entities/profile';
import { Button, ScreenHeader, Text } from '@/shared/ui';

function BlockedPage() {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const blocked = useUserList({ kind: 'blocked' });
  const block = useBlock();

  const unblockButton = (user: UserCard) => (
    <Button
      type="button"
      size="control"
      variant="secondary"
      disabled={block.isPending}
      onClick={() => {
        block.mutate(
          { userId: user.id, blocked: false },
          {
            onError: showError,
          },
        );
      }}
    >
      {t('social.unblock')}
    </Button>
  );

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t('people.blocked')} />
      <UserList
        query={blocked}
        actions={unblockButton}
        empty={<Text tone="muted">{t('people.noBlocked')}</Text>}
      />
    </main>
  );
}

export { BlockedPage };
