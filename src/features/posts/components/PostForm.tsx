import { Dumbbell, X } from 'lucide-react';
import { useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { WorkoutPickerSheet } from '@/features/posts/components/WorkoutPickerSheet';
import {
  type AttachedWorkout,
  isEmptyPost,
  type PostFormValues,
  toPostInput,
} from '@/features/posts/model/post-form';
import {
  appendPhotos,
  type EditablePhoto,
  PhotoListEditor,
  replacePhotos,
  usePhotoUploads,
} from '@/entities/media';
import { MAX_POST_TEXT, useSavePost } from '@/entities/post';
import { useSocialErrorToast } from '@/entities/profile';
import { useLoadWorkout } from '@/entities/training';
import { moveById, toast, useSheet, uuidV7 } from '@/shared/lib';
import {
  Button,
  Card,
  ConfirmSheet,
  IconButton,
  ScreenHeader,
  Text,
  Textarea,
} from '@/shared/ui';

function PostForm({
  title,
  postId,
  initial,
  submitLabel,
  onSaved,
  onLeave,
}: {
  title: string;
  postId?: string;
  initial: PostFormValues;
  submitLabel: string;
  onSaved: (postId: string) => void;
  onLeave: () => void;
}) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const [id] = useState(() => postId ?? uuidV7());
  const [text, setText] = useState(initial.text);
  const [photos, setPhotos] = useState<EditablePhoto[]>(initial.photos);
  const [workout, setWorkout] = useState<AttachedWorkout | null>(
    initial.workout,
  );
  const [initialInput] = useState(() => JSON.stringify(toPostInput(initial)));
  const sheet = useSheet<'workout' | 'leave'>();
  const save = useSavePost();
  const loadWorkout = useLoadWorkout();
  const uploads = usePhotoUploads({
    count: photos.length,
    onUploaded: (photo) => {
      setPhotos((current) => appendPhotos(current, [photo]));
    },
    onError: (key) => {
      toast.error(t(key));
    },
  });
  const input = toPostInput({ text, photos, workout });

  function changeWorkout(next: AttachedWorkout | null) {
    setPhotos((current) =>
      replacePhotos(current, workout?.photos ?? [], next?.photos ?? []),
    );
    setWorkout(next);
  }

  async function pickWorkout(workoutId: string) {
    sheet.close();
    try {
      const picked = await loadWorkout(workoutId);
      changeWorkout({
        id: picked.id,
        name: picked.name,
        photos: picked.media,
      });
    } catch (error) {
      showError(error);
    }
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate(
      { id, post: input },
      {
        onSuccess: (saved) => {
          onSaved(saved.id);
        },
        onError: showError,
      },
    );
  }

  const leave = () => {
    if (JSON.stringify(input) !== initialInput) {
      sheet.show('leave');
    } else {
      onLeave();
    }
  };

  const movePhoto = (photoId: string, direction: -1 | 1) => {
    setPhotos((current) => moveById(current, photoId, direction));
  };

  const removePhoto = (photoId: string) => {
    setPhotos((current) => current.filter((photo) => photo.id !== photoId));
  };

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={title} onBack={leave} />
      <form className="flex flex-col gap-4" noValidate onSubmit={submit}>
        <Textarea
          value={text}
          maxLength={MAX_POST_TEXT}
          aria-label={t('posts.text')}
          placeholder={t('posts.textPlaceholder')}
          onChange={(event) => {
            setText(event.target.value);
          }}
        />
        {workout ? (
          <Card className="flex-row items-center">
            <Dumbbell className="size-5 shrink-0 text-primary" aria-hidden />
            <Text weight="semibold" className="min-w-0 flex-1 truncate">
              {workout.name}
            </Text>
            <IconButton
              aria-label={t('posts.detachWorkout')}
              onClick={() => {
                changeWorkout(null);
              }}
            >
              <X aria-hidden />
            </IconButton>
          </Card>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() => {
            sheet.show('workout');
          }}
        >
          <Dumbbell className="size-4" aria-hidden />
          {workout ? t('posts.changeWorkout') : t('posts.attachWorkout')}
        </Button>
        <PhotoListEditor
          photos={photos}
          pending={uploads.pending}
          progress={uploads.progress}
          onAdd={(files) => {
            void uploads.add(files);
          }}
          onRemove={removePhoto}
          onMove={movePhoto}
        />
        {workout && workout.photos.length > 0 ? (
          <Text size="xs" tone="muted">
            {t('posts.photosHint')}
          </Text>
        ) : null}
        <Button
          type="submit"
          fullWidth
          loading={save.isPending}
          disabled={uploads.pending > 0 || isEmptyPost(input)}
        >
          {submitLabel}
        </Button>
      </form>
      <WorkoutPickerSheet
        {...sheet.bind('workout')}
        onPick={(workoutId) => {
          void pickWorkout(workoutId);
        }}
      />
      <ConfirmSheet
        {...sheet.bind('leave')}
        title={t('posts.discardTitle')}
        cancelLabel={t('posts.keepEditing')}
        confirmLabel={t('posts.discard')}
        onConfirm={onLeave}
      >
        <Text tone="muted">{t('posts.discardHint')}</Text>
      </ConfirmSheet>
    </main>
  );
}

export { PostForm };
