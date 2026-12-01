import type { EditablePhoto } from '@/entities/media';
import type { PostInput } from '@/entities/post';
import { blankToNull } from '@/shared/lib';

export interface AttachedWorkout {
  id: string;
  name: string;
  photos: EditablePhoto[];
}

export interface PostFormValues {
  text: string;
  photos: EditablePhoto[];
  workout: AttachedWorkout | null;
}

export const EMPTY_POST: PostFormValues = {
  text: '',
  photos: [],
  workout: null,
};

export function toPostInput(values: PostFormValues): PostInput {
  return {
    text: blankToNull(values.text),
    workoutId: values.workout?.id ?? null,
    mediaIds: values.photos.map((photo) => photo.id),
  };
}

export function isEmptyPost(input: PostInput): boolean {
  return (
    input.text === null &&
    input.workoutId === null &&
    input.mediaIds.length === 0
  );
}
