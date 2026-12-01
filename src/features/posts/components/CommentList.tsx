import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CommentMenu } from '@/features/posts/components/CommentMenu';
import { CommentRow } from '@/features/posts/components/CommentRow';
import { type Comment, useComments } from '@/entities/post';
import { PagedList, Text } from '@/shared/ui';

function CommentList({
  postId,
  onReply,
}: {
  postId: string;
  onReply: (nickname: string) => void;
}) {
  const { t } = useTranslation();
  const comments = useComments(postId);
  const [selected, setSelected] = useState<Comment | null>(null);

  return (
    <div className="flex-1">
      <PagedList
        query={comments}
        className="flex flex-col"
        empty={<Text tone="muted">{t('posts.noComments')}</Text>}
        renderItem={(comment) => (
          <CommentRow
            postId={postId}
            comment={comment}
            selected={selected?.id === comment.id}
            onReply={onReply}
            onMenu={setSelected}
          />
        )}
      />
      <CommentMenu
        postId={postId}
        comment={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
    </div>
  );
}

export { CommentList };
