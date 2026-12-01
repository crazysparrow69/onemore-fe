import { SharedWorkoutView } from '@/features/posts/components/SharedWorkoutView';
import { useUserWorkout } from '@/entities/training';

function WorkoutOfUser({
  userId,
  workoutId,
}: {
  userId: string;
  workoutId: string;
}) {
  const workout = useUserWorkout(userId, workoutId);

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

export { WorkoutOfUser };
