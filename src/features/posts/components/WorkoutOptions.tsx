import { useTranslation } from 'react-i18next';
import { dateLabel, useWorkoutList } from '@/entities/training';
import { Button, PagedList, Text } from '@/shared/ui';

function WorkoutOptions({ onPick }: { onPick: (workoutId: string) => void }) {
  const { t, i18n } = useTranslation();
  const list = useWorkoutList();

  return (
    <PagedList
      query={list}
      className="flex flex-col"
      empty={<Text tone="muted">{t('workout.historyEmpty')}</Text>}
      renderItem={(workout) => (
        <Button
          type="button"
          variant="row"
          size="row"
          className="flex-col items-start gap-0"
          onClick={() => {
            onPick(workout.id);
          }}
        >
          <Text as="span" weight="semibold">
            {workout.name}
          </Text>
          <Text as="span" size="sm" tone="muted">
            {dateLabel(workout.localDate, i18n.language)} ·{' '}
            {t('workout.exercisesCount', {
              count: workout.summary.exerciseCount,
            })}
          </Text>
        </Button>
      )}
    />
  );
}

export { WorkoutOptions };
