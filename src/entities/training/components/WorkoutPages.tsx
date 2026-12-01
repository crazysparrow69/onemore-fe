import { useTranslation } from 'react-i18next';
import type { useWorkoutList } from '@/entities/training/api/use-workouts';
import {
  WorkoutCard,
  type WorkoutOwner,
} from '@/entities/training/components/WorkoutCard';
import { PagedList, Text } from '@/shared/ui';

function WorkoutPages({
  list,
  owner,
}: {
  list: ReturnType<typeof useWorkoutList>;
  owner?: WorkoutOwner;
}) {
  const { t } = useTranslation();

  return (
    <PagedList
      query={list}
      skeletonClassName="h-40"
      renderItem={(workout) => <WorkoutCard workout={workout} owner={owner} />}
      empty={
        <div className="flex flex-col gap-1 py-2">
          <Text weight="medium">{t('workout.historyEmpty')}</Text>
          {owner ? null : (
            <Text tone="muted">{t('workout.historyEmptyHint')}</Text>
          )}
        </div>
      }
    />
  );
}

export { WorkoutPages };
