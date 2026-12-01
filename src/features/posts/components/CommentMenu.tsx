import { Flag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { type Comment, useDeleteComment } from '@/entities/post';
import { ReportSheet, useSocialErrorToast } from '@/entities/profile';
import { ActionItem, ActionList, BottomSheet } from '@/shared/ui';

function CommentMenu({
  postId,
  comment,
  onClose,
}: {
  postId: string;
  comment: Comment | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const remove = useDeleteComment(postId);
  const [reported, setReported] = useState<string | null>(null);

  const deleteComment = (commentId: string) => {
    onClose();
    remove.mutate(commentId, {
      onError: showError,
    });
  };

  const report = (commentId: string) => {
    onClose();
    setReported(commentId);
  };

  const closeSheet = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <>
      <BottomSheet
        compact
        open={comment !== null}
        onOpenChange={closeSheet}
        title={t('posts.commentMenu')}
      >
        <ActionList>
          {comment && !comment.isMine ? (
            <ActionItem
              icon={Flag}
              onClick={() => {
                report(comment.id);
              }}
            >
              {t('posts.reportComment')}
            </ActionItem>
          ) : null}
          {comment?.canDelete ? (
            <ActionItem
              icon={Trash2}
              destructive
              onClick={() => {
                deleteComment(comment.id);
              }}
            >
              {t('posts.deleteComment')}
            </ActionItem>
          ) : null}
        </ActionList>
      </BottomSheet>
      <ReportSheet
        target={reported ? { targetType: 'comment', targetId: reported } : null}
        onClose={() => {
          setReported(null);
        }}
      />
    </>
  );
}

export { CommentMenu };
