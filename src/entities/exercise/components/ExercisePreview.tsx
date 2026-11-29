import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  useExercise,
  useExerciseLabels,
} from '@/entities/exercise/api/use-exercises';
import { ExercisePhotos } from '@/entities/exercise/components/ExercisePhotos';
import { ExercisePlaceholder } from '@/entities/exercise/components/ExercisePlaceholder';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';
import { Text } from '@/shared/ui/text';

function ExercisePreview({ exerciseId }: { exerciseId: string }) {
  const { t } = useTranslation();
  const exercise = useExercise(exerciseId);
  const labels = useExerciseLabels();
  const data = exercise.data;

  if (!data) {
    return (
      <div className="flex flex-col gap-3 pb-4">
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-full" />
      </div>
    );
  }

  const secondary = data.secondaryMuscles
    .map((id) => labels.muscle(id))
    .join(', ');
  const chips = [
    labels.equipment(data.equipment),
    data.level ? labels.level(data.level) : null,
    data.category ? labels.category(data.category) : null,
    data.mechanic ? labels.mechanic(data.mechanic) : null,
    data.force ? labels.force(data.force) : null,
  ].filter((chip): chip is string => chip !== null);

  return (
    <div className="flex flex-col gap-3 pb-4">
      <div className="overflow-hidden rounded-xl">
        {data.imageKeys.length > 0 ? (
          <ExercisePhotos
            key={data.id}
            keys={data.imageKeys}
            label={t('catalog.togglePhotos')}
          />
        ) : (
          <ExercisePlaceholder
            seed={data.id}
            className="aspect-[4/3] w-full"
            iconClassName="size-16"
          />
        )}
      </div>
      <div className="flex flex-col gap-1">
        <Text weight="semibold" className="leading-snug">
          {data.name}
        </Text>
        <Text tone="muted" size="sm">
          {t('catalog.primary', {
            muscles: data.primaryMuscles
              .map((id) => labels.muscle(id))
              .join(', '),
          })}
        </Text>
        {secondary.length > 0 ? (
          <Text tone="muted" size="sm">
            {t('catalog.secondary', { muscles: secondary })}
          </Text>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <Badge key={chip}>{chip}</Badge>
        ))}
      </div>
      <Button asChild variant="secondary" size="control" fullWidth>
        <Link to="/exercises/$exerciseId" params={{ exerciseId: data.id }}>
          {t('catalog.openExercise')}
        </Link>
      </Button>
    </div>
  );
}

export { ExercisePreview };
