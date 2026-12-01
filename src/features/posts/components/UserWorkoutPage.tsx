import { getRouteApi } from '@tanstack/react-router';
import { SharedWorkoutView } from '@/features/posts/components/SharedWorkoutView';
import { WorkoutOfUser } from '@/features/posts/components/WorkoutOfUser';
import { useProfile } from '@/entities/profile';

const route = getRouteApi('/u/$nickname/workouts/$workoutId');

function UserWorkoutPage() {
  const { nickname, workoutId } = route.useParams();
  const profile = useProfile(nickname);

  return profile.data ? (
    <WorkoutOfUser userId={profile.data.id} workoutId={workoutId} />
  ) : (
    <SharedWorkoutView
      workout={undefined}
      error={profile.error}
      onRetry={() => {
        void profile.refetch();
      }}
    />
  );
}

export { UserWorkoutPage };
