import { useState } from 'react';
import { useImagePreparation } from '@/entities/media/api/use-image-preparation';
import { useMediaUpload } from '@/entities/media/api/use-media-upload';
import { isAborted, mediaErrorKey } from '@/entities/media/model/media-error';
import { type EditablePhoto, MAX_PHOTOS } from '@/entities/media/model/photo';
import { takeRoom } from '@/shared/lib';

export interface PhotoUploads {
  pending: number;
  progress: number;
  add: (files: readonly File[]) => Promise<void>;
}

export function usePhotoUploads({
  count,
  onUploaded,
  onError,
}: {
  count: number;
  onUploaded: (photo: EditablePhoto) => void;
  onError: (key: ReturnType<typeof mediaErrorKey>) => void;
}): PhotoUploads {
  const upload = useMediaUpload('post_photo');
  const preparation = useImagePreparation();
  const [pending, setPending] = useState(0);

  async function add(files: readonly File[]) {
    const accepted = takeRoom(files, count + pending, MAX_PHOTOS);
    setPending((value) => value + accepted.length);
    for (const file of accepted) {
      try {
        const ready = await preparation.prepare(file);
        const uploaded = await upload.start(ready);
        onUploaded(uploaded);
      } catch (error) {
        if (!isAborted(error)) {
          onError(mediaErrorKey(error));
        }
      } finally {
        setPending((value) => value - 1);
      }
    }
  }

  return { pending, progress: upload.progress, add };
}
