import { useUserWorkoutList } from '@/entities/training/api/use-workouts';
import type { WorkoutOwner } from '@/entities/training/components/WorkoutCard';
import { WorkoutPages } from '@/entities/training/components/WorkoutPages';

function UserWorkoutList({ owner }: { owner: WorkoutOwner }) {
  return <WorkoutPages list={useUserWorkoutList(owner.id)} owner={owner} />;
}

export { UserWorkoutList };
