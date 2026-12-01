import { getRouteApi, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { PostForm } from '@/features/posts/components/PostForm';
import { PostScreen } from '@/features/posts/components/PostScreen';
import { toast } from '@/shared/lib';

const route = getRouteApi('/posts/$postId/edit');

function PostEditPage() {
  const { t } = useTranslation();
  const { postId } = route.useParams();
  const router = useRouter();

  const back = () => {
    void router.navigate({
      to: '/posts/$postId',
      params: { postId },
      replace: true,
    });
  };

  return (
    <PostScreen postId={postId} title={t('posts.editTitle')}>
      {(post) => (
        <PostForm
          title={t('posts.editTitle')}
          submitLabel={t('posts.save')}
          postId={post.id}
          initial={{
            text: post.text ?? '',
            photos: post.media,
            workout: post.workout
              ? { id: post.workout.id, name: post.workout.name, photos: [] }
              : null,
          }}
          onSaved={() => {
            toast.success(t('posts.saved'));
            back();
          }}
          onLeave={back}
        />
      )}
    </PostScreen>
  );
}

export { PostEditPage };
