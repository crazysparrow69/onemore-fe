import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ExerciseThumb } from '@/entities/exercise';
import {
  type useWorkout,
  setLabel,
  setMark,
  workingNumbers,
} from '@/entities/training';
import type { Units } from '@/entities/user';
import { Badge, Text } from '@/shared/ui';

function WorkoutExerciseSection({
  exercise,
  units,
}: {
  exercise: NonNullable<
    ReturnType<typeof useWorkout>['data']
  >['exercises'][number];
  units: Units;
}) {
  const { t, i18n } = useTranslation();
  const numbers = workingNumbers(exercise.sets);

  return (
    <section key={exercise.id} className="flex flex-col gap-3 p-4">
      <header className="flex items-center gap-3">
        <ExerciseThumb
          image={exercise.image}
          seed={exercise.exerciseId}
          size="sm"
        />
        <Link
          to="/exercises/$exerciseId"
          params={{ exerciseId: exercise.exerciseId }}
          className="min-w-0 flex-1 truncate text-lg font-semibold text-primary outline-none focus-visible:underline"
        >
          {exercise.name}
        </Link>
      </header>
      {exercise.notes ? (
        <Text size="sm" tone="muted" className="whitespace-pre-wrap">
          {exercise.notes}
        </Text>
      ) : null}
      <ol className="flex flex-col gap-1.5">
        {exercise.sets.map((set, index) => (
          <li className="flex items-center gap-3 text-base">
            <Badge shape="square">
              {setMark(set.kind, numbers[index] ?? 0, t)}
            </Badge>
            <Text as="span" numeric>
              {setLabel(set, { units, language: i18n.language, t })}
            </Text>
          </li>
        ))}
      </ol>
    </section>
  );
}

export { WorkoutExerciseSection };
