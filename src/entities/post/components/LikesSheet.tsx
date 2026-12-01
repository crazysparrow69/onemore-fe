import { useTranslation } from 'react-i18next';
import { useUserList, UserList } from '@/entities/profile';
import { BottomSheet, Text } from '@/shared/ui';

function LikesSheet({
  postId,
  onClose,
}: {
  postId: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const likes = useUserList({ kind: 'likes', postId });

  const closeSheet = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <BottomSheet open onOpenChange={closeSheet} title={t('posts.likes')}>
      <UserList
        query={likes}
        empty={<Text tone="muted">{t('posts.noLikes')}</Text>}
      />
    </BottomSheet>
  );
}

export { LikesSheet };
