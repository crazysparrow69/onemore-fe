import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type EditablePhoto,
  PhotoListEditor,
  usePhotoUploads,
} from '@/entities/media';
import {
  useChangeWorkoutMedia,
  type WorkoutDetails,
} from '@/entities/training';
import { moveById, toast } from '@/shared/lib';
import { Text } from '@/shared/ui';

function WorkoutPhotos({ workout }: { workout: WorkoutDetails }) {
  const { t } = useTranslation();
  const change = useChangeWorkoutMedia(workout.id);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const apply = (next: (current: string[]) => string[]) => {
    change.mutate(next, {
      onError: () => {
        toast.error(t('media.errors.failed'));
      },
    });
  };

  const attach = (photo: EditablePhoto) => {
    if (photo.previewUrl) {
      const url = photo.previewUrl;
      setPreviews((current) => ({ ...current, [photo.id]: url }));
    }
    apply((current) => [...current, photo.id]);
  };

  const uploads = usePhotoUploads({
    count: workout.media.length,
    onUploaded: attach,
    onError: (key) => {
      toast.error(t(key));
    },
  });

  const photos = workout.media.map((photo) => ({
    ...photo,
    previewUrl: previews[photo.id],
  }));

  const remove = (id: string) => {
    apply((current) => current.filter((item) => item !== id));
  };

  const move = (id: string, direction: -1 | 1) => {
    apply((current) =>
      moveById(
        current.map((item) => ({ id: item })),
        id,
        direction,
      ).map((item) => item.id),
    );
  };

  return (
    <section className="flex flex-col gap-2 px-4 pt-4">
      <Text as="h2" size="sm" tone="muted">
        {t('workout.photos')}
      </Text>
      <PhotoListEditor
        photos={photos}
        pending={uploads.pending}
        progress={uploads.progress}
        disabled={change.isPending}
        onAdd={(files) => {
          void uploads.add(files);
        }}
        onRemove={remove}
        onMove={move}
      />
    </section>
  );
}

export { WorkoutPhotos };
