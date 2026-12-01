import { getRouteApi, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { PostForm } from '@/features/posts/components/PostForm';
import { NewWorkoutPost } from '@/features/posts/components/NewWorkoutPost';
import { NicknameRequired } from '@/entities/profile';
import { useCurrentUser } from '@/entities/user';
import {
  EMPTY_POST,
  type PostFormValues,
} from '@/features/posts/model/post-form';
import { toast, useGoBack } from '@/shared/lib';
import { ScreenHeader, Skeleton } from '@/shared/ui';

const route = getRouteApi('/posts/new');

function PostNewPage() {
  const { t } = useTranslation();
  const { workoutId } = route.useSearch();
  const router = useRouter();
  const user = useCurrentUser();
  const goBack = useGoBack();

  if (!user.data?.nickname) {
    return (
      <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        <ScreenHeader title={t('posts.new')} />
        {user.data ? (
          <NicknameRequired />
        ) : (
          <Skeleton className="h-40 w-full rounded-xl" aria-hidden />
        )}
      </main>
    );
  }

  const form = (initial: PostFormValues) => (
    <PostForm
      title={t('posts.new')}
      submitLabel={t('posts.publish')}
      initial={initial}
      onSaved={() => {
        toast.success(t('posts.published'));
        void router.navigate({ to: '/', replace: true });
      }}
      onLeave={goBack}
    />
  );

  return workoutId ? (
    <NewWorkoutPost workoutId={workoutId}>{form}</NewWorkoutPost>
  ) : (
    form(EMPTY_POST)
  );
}

export { PostNewPage };
