import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { type Post, usePost } from '@/entities/post';
import { hasErrorCode } from '@/shared/api';
import { ErrorState, ScreenHeader, Skeleton, Text } from '@/shared/ui';

function PostScreen({
  postId,
  title,
  children,
}: {
  postId: string;
  title: string;
  children: (post: Post) => ReactNode;
}) {
  const { t } = useTranslation();
  const post = usePost(postId);

  if (post.data) {
    return children(post.data);
  }

  function renderState() {
    if (hasErrorCode(post.error, 'POST_NOT_FOUND')) {
      return <Text tone="muted">{t('posts.notFound')}</Text>;
    }
    if (post.isError) {
      return (
        <ErrorState
          onRetry={() => {
            void post.refetch();
          }}
        />
      );
    }
    return <Skeleton className="h-64 w-full rounded-xl" aria-hidden />;
  }

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={title} />
      {renderState()}
    </main>
  );
}

export { PostScreen };
