import { useWorkoutList } from '@/entities/training/api/use-workouts';
import { WorkoutPages } from '@/entities/training/components/WorkoutPages';

function WorkoutHistoryList() {
  return <WorkoutPages list={useWorkoutList()} />;
}

export { WorkoutHistoryList };
