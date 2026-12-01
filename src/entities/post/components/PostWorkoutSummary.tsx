import { Link } from '@tanstack/react-router';
import { Dumbbell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { PostWorkoutCard } from '@/entities/post/api/posts.service';
import { dateLabel, setLabel, WorkoutSummaryStats } from '@/entities/training';
import { useCurrentUser } from '@/entities/user';
import { Text } from '@/shared/ui';

const SHOWN_EXERCISES = 4;

function PostWorkoutSummary({
  postId,
  workout,
}: {
  postId: string;
  workout: PostWorkoutCard;
}) {
  const { t, i18n } = useTranslation();
  const user = useCurrentUser();
  const units = user.data?.units ?? 'kg';
  const rest = workout.exercises.length - SHOWN_EXERCISES;

  const rows = workout.exercises
    .slice(0, SHOWN_EXERCISES)
    .map((exercise, index) => (
      <li
        key={`${exercise.exerciseId}-${String(index)}`}
        className="flex justify-between gap-3"
      >
        <span className="min-w-0 truncate">
          {t('workout.setsCount', { count: exercise.setCount })} {exercise.name}
        </span>
        {exercise.bestSet ? (
          <span className="shrink-0 text-muted-foreground tabular-nums">
            {setLabel(exercise.bestSet, { units, language: i18n.language, t })}
          </span>
        ) : null}
      </li>
    ));

  return (
    <Link
      to="/posts/$postId/workout"
      params={{ postId }}
      className="flex flex-col gap-3 rounded-lg bg-secondary p-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <span className="flex items-center gap-2">
        <Dumbbell className="size-5 shrink-0 text-primary" aria-hidden />
        <Text as="span" weight="semibold" className="min-w-0 truncate">
          {workout.name}
        </Text>
        <Text as="span" size="sm" tone="muted" className="ml-auto shrink-0">
          {dateLabel(workout.localDate, i18n.language)}
        </Text>
      </span>
      <WorkoutSummaryStats totals={workout.summary} units={units} />
      <ul className="flex flex-col gap-1 text-sm">
        {rows}
        {rest > 0 ? (
          <li className="text-muted-foreground">
            {t('workout.moreExercises', { count: rest })}
          </li>
        ) : null}
      </ul>
    </Link>
  );
}

export { PostWorkoutSummary };
