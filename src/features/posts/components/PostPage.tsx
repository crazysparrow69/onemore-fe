import { getRouteApi, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { PostScreen } from '@/features/posts/components/PostScreen';
import { PostCard } from '@/entities/post';
import { ScreenHeader } from '@/shared/ui';

const route = getRouteApi('/posts/$postId');

function PostPage() {
  const { t } = useTranslation();
  const { postId } = route.useParams();
  const router = useRouter();

  return (
    <PostScreen postId={postId} title={t('posts.title')}>
      {(post) => (
        <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
          <ScreenHeader title={t('posts.title')} />
          <PostCard
            post={post}
            expanded
            onDeleted={() => {
              void router.navigate({ to: '/', replace: true });
            }}
          />
        </main>
      )}
    </PostScreen>
  );
}

export { PostPage };
