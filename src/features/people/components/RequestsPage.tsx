import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  useSocialErrorToast,
  useAnswerFollowRequest,
  type UserCard,
  UserList,
  useUserList,
} from '@/entities/profile';
import { IconButton, ScreenHeader, Text } from '@/shared/ui';

function RequestsPage() {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const requests = useUserList({ kind: 'requests' });
  const answer = useAnswerFollowRequest();

  const reply = (userId: string, accept: boolean) => {
    answer.mutate(
      { userId, accept },
      {
        onError: showError,
      },
    );
  };

  const buttons = (user: UserCard) => (
    <div className="flex gap-2">
      <IconButton
        aria-label={t('people.accept', { nickname: user.nickname })}
        disabled={answer.isPending}
        className="bg-primary text-primary-foreground hover:bg-primary/90"
        onClick={() => {
          reply(user.id, true);
        }}
      >
        <Check aria-hidden />
      </IconButton>
      <IconButton
        aria-label={t('people.decline', { nickname: user.nickname })}
        disabled={answer.isPending}
        onClick={() => {
          reply(user.id, false);
        }}
      >
        <X aria-hidden />
      </IconButton>
    </div>
  );

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t('people.requests')} />
      <UserList
        query={requests}
        actions={buttons}
        empty={<Text tone="muted">{t('people.noRequests')}</Text>}
      />
    </main>
  );
}

export { RequestsPage };
