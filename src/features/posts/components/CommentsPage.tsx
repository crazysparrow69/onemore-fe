import { getRouteApi } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CommentComposer } from '@/features/posts/components/CommentComposer';
import { CommentList } from '@/features/posts/components/CommentList';
import { CommentsPostHeader } from '@/features/posts/components/CommentsPostHeader';
import { PostScreen } from '@/features/posts/components/PostScreen';
import { replyText } from '@/entities/post';
import { ScreenHeader } from '@/shared/ui';

const route = getRouteApi('/posts/$postId/comments');

function CommentsPage() {
  const { t } = useTranslation();
  const { postId } = route.useParams();
  const { compose = false } = route.useSearch();
  const [text, setText] = useState('');
  const input = useRef<HTMLTextAreaElement>(null);

  const reply = (nickname: string) => {
    setText((current) => replyText(current, nickname));
    input.current?.focus();
  };

  return (
    <PostScreen postId={postId} title={t('posts.commentsTitle')}>
      {(post) => (
        <main className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-4">
          <ScreenHeader title={t('posts.commentsTitle')} centered />
          <CommentsPostHeader post={post} />
          <CommentList postId={postId} onReply={reply} />
          <CommentComposer
            postId={postId}
            text={text}
            onTextChange={setText}
            inputRef={input}
            autoFocus={compose}
          />
        </main>
      )}
    </PostScreen>
  );
}

export { CommentsPage };
