import { z } from 'zod';

export const MAX_PHOTOS = 10;

export const photoSchema = z.object({
  id: z.string(),
  key: z.string(),
  width: z.number().nullable(),
  height: z.number().nullable(),
});

export type Photo = z.infer<typeof photoSchema>;

export interface EditablePhoto {
  id: string;
  key: string;
  previewUrl?: string;
}
