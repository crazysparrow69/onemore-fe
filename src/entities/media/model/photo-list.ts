import { type EditablePhoto, MAX_PHOTOS } from '@/entities/media/model/photo';

export function appendPhotos(
  current: readonly EditablePhoto[],
  added: readonly EditablePhoto[],
): EditablePhoto[] {
  const known = new Set(current.map((photo) => photo.id));
  return [...current, ...added.filter((photo) => !known.has(photo.id))].slice(
    0,
    MAX_PHOTOS,
  );
}

export function replacePhotos(
  current: readonly EditablePhoto[],
  removed: readonly EditablePhoto[],
  added: readonly EditablePhoto[],
): EditablePhoto[] {
  const gone = new Set(removed.map((photo) => photo.id));
  return appendPhotos(
    current.filter((photo) => !gone.has(photo.id)),
    added,
  );
}
