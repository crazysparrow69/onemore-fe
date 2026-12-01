import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  EMPTY_POST,
  type PostFormValues,
} from '@/features/posts/model/post-form';
import { useWorkout } from '@/entities/training';
import { ErrorState, ScreenHeader, Skeleton } from '@/shared/ui';

function NewWorkoutPost({
  workoutId,
  children,
}: {
  workoutId: string;
  children: (initial: PostFormValues) => ReactNode;
}) {
  const { t } = useTranslation();
  const workout = useWorkout(workoutId);

  if (!workout.data) {
    return (
      <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        <ScreenHeader title={t('posts.new')} />
        {workout.isError ? (
          <ErrorState
            onRetry={() => {
              void workout.refetch();
            }}
          />
        ) : (
          <Skeleton className="h-40 w-full rounded-xl" aria-hidden />
        )}
      </main>
    );
  }

  const { id, name, media } = workout.data;
  return children({
    ...EMPTY_POST,
    photos: media,
    workout: { id, name, photos: media },
  });
}

export { NewWorkoutPost };
