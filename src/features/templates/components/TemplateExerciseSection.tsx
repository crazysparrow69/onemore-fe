import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ExerciseThumb } from '@/entities/exercise/components/ExerciseRow';
import {
  setLabel,
  setMark,
  workingNumbers,
} from '@/entities/training/model/display';
import { formatClock } from '@/entities/training/model/format';
import type { Units } from '@/entities/user/api/current-user.service';
import type { useTemplate } from '@/features/templates/api/use-templates';
import { Badge } from '@/shared/ui/badge';
import { Text } from '@/shared/ui/text';

function TemplateExerciseSection({
  exercise,
  units,
}: {
  exercise: NonNullable<
    ReturnType<typeof useTemplate>['data']
  >['exercises'][number];
  units: Units;
}) {
  const { t, i18n } = useTranslation();
  const numbers = workingNumbers(exercise.sets);

  return (
    <section className="flex flex-col gap-3 p-4">
      <header className="flex items-center gap-3">
        <ExerciseThumb
          image={exercise.image}
          seed={exercise.exerciseId}
          size="sm"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Link
            to="/exercises/$exerciseId"
            params={{ exerciseId: exercise.exerciseId }}
            className="truncate text-lg font-semibold text-primary outline-none focus-visible:underline"
          >
            {exercise.name}
          </Link>
          {exercise.archived ? (
            <Text size="sm" tone="muted">
              {t('templates.archivedExercise')}
            </Text>
          ) : null}
        </div>
      </header>
      {exercise.restSeconds !== null ? (
        <Text size="sm" tone="muted">
          {t('workout.rest.button', {
            value: formatClock(exercise.restSeconds),
          })}
        </Text>
      ) : null}
      {exercise.notes ? (
        <Text size="sm" tone="muted" className="whitespace-pre-wrap">
          {exercise.notes}
        </Text>
      ) : null}
      <ol className="flex flex-col gap-1.5">
        {exercise.sets.map((set, index) => (
          <li key={index} className="flex items-center gap-3 text-base">
            <Badge shape="square">
              {setMark(set.kind, numbers[index] ?? 0, t)}
            </Badge>
            <Text as="span" numeric>
              {setLabel(set, {
                units,
                language: i18n.language,
                t,
              }) || t('templates.noValues')}
            </Text>
          </li>
        ))}
      </ol>
    </section>
  );
}

export { TemplateExerciseSection };
