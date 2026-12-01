import { useTranslation } from 'react-i18next';
import {
  dateLabel,
  timeLabel,
  type WorkoutDetails,
  WorkoutExerciseSection,
  WorkoutSummaryStats,
} from '@/entities/training';
import { useCurrentUser } from '@/entities/user';
import { hasErrorCode } from '@/shared/api';
import { ErrorState, ScreenHeader, Skeleton, Text } from '@/shared/ui';

function SharedWorkoutView({
  workout,
  error,
  onRetry,
}: {
  workout: WorkoutDetails | undefined;
  error: Error | null;
  onRetry: () => void;
}) {
  const { t, i18n } = useTranslation();
  const user = useCurrentUser();
  const units = user.data?.units ?? 'kg';

  function renderState() {
    if (hasErrorCode(error, 'WORKOUT_NOT_FOUND')) {
      return <Text tone="muted">{t('workout.notFound')}</Text>;
    }
    if (hasErrorCode(error, 'PROFILE_PRIVATE')) {
      return <Text tone="muted">{t('profile.workoutsClosed')}</Text>;
    }
    if (error) {
      return <ErrorState onRetry={onRetry} />;
    }
    return <Skeleton className="h-40 w-full rounded-xl" aria-hidden />;
  }

  return (
    <main className="flex flex-1 flex-col gap-4 pt-4 pb-8">
      <div className="px-4">
        <ScreenHeader title={workout?.name ?? t('workout.title')} />
      </div>
      {workout ? (
        <>
          <Text size="sm" tone="muted" className="px-4">
            {dateLabel(workout.localDate, i18n.language)} ·{' '}
            {timeLabel(workout.startedAt, workout.timeZone, i18n.language)}
          </Text>
          <WorkoutSummaryStats
            totals={workout.summary}
            units={units}
            size="md"
            className="border-y border-border px-4 py-3"
          />
          <div className="flex flex-col divide-y divide-border">
            {workout.exercises.map((exercise) => (
              <WorkoutExerciseSection
                key={exercise.id}
                exercise={exercise}
                units={units}
                linked={false}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="px-4">{renderState()}</div>
      )}
    </main>
  );
}

export { SharedWorkoutView };
