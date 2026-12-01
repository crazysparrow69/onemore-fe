import { getRouteApi } from '@tanstack/react-router';
import { SharedWorkoutView } from '@/features/posts/components/SharedWorkoutView';
import { usePostWorkout } from '@/entities/training';

const route = getRouteApi('/posts/$postId/workout');

function PostWorkoutPage() {
  const { postId } = route.useParams();
  const workout = usePostWorkout(postId);

  return (
    <SharedWorkoutView
      workout={workout.data}
      error={workout.error}
      onRetry={() => {
        void workout.refetch();
      }}
    />
  );
}

export { PostWorkoutPage };
