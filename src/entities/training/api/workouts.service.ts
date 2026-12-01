import { z } from 'zod';
import { photoSchema } from '@/entities/media';
import { api } from '@/entities/user';
import type { WorkoutPayload } from '@/entities/training/model/draft';
import { previousExerciseSchema } from '@/entities/training/model/previous';
import { type ApiClient, parseResponse, resourcePath } from '@/shared/api';

export const WORKOUTS_PAGE_SIZE = 20;

export const totalsSchema = z.object({
  durationS: z.number(),
  volumeKg: z.number(),
  setCount: z.number(),
  exerciseCount: z.number(),
});

export const setValuesSchema = z.object({
  weightKg: z.number().nullable(),
  reps: z.number().nullable(),
  durationS: z.number().nullable(),
  distanceM: z.number().nullable(),
});

const setSchema = setValuesSchema.extend({
  kind: z.enum(['warmup', 'working', 'drop', 'failure']),
  completedAt: z.string().nullable(),
});

const exerciseSchema = z.object({
  id: z.string(),
  exerciseId: z.string(),
  name: z.string(),
  image: z.string().nullable(),
  type: z.string(),
  custom: z.boolean(),
  notes: z.string().nullable(),
  restSeconds: z.number().nullable(),
  sets: z.array(setSchema),
});

const baseShape = {
  id: z.string(),
  templateId: z.string().nullable(),
  name: z.string(),
  notes: z.string().nullable(),
  startedAt: z.string(),
  endedAt: z.string(),
  localDate: z.string(),
  timeZone: z.string(),
  summary: totalsSchema,
};

const detailsSchema = z.object({
  ...baseShape,
  exercises: z.array(exerciseSchema),
  media: z.array(photoSchema),
});

const listItemSchema = z.object({
  ...baseShape,
  exercises: z.array(
    z.object({
      exerciseId: z.string(),
      name: z.string(),
      image: z.string().nullable(),
      setCount: z.number(),
    }),
  ),
});

const listSchema = z.object({
  items: z.array(listItemSchema),
  total: z.number(),
  nextOffset: z.number().nullable(),
});

const previousSetsSchema = z.object({
  items: z.array(previousExerciseSchema.extend({ exerciseId: z.string() })),
});

export type PreviousSetsResponse = z.infer<typeof previousSetsSchema>;
export type WorkoutTotals = z.infer<typeof totalsSchema>;
export type WorkoutSet = z.infer<typeof setSchema>;
export type WorkoutExercise = z.infer<typeof exerciseSchema>;
export type WorkoutDetails = z.infer<typeof detailsSchema>;
export type WorkoutListItem = z.infer<typeof listItemSchema>;
export type WorkoutList = z.infer<typeof listSchema>;

export async function saveWorkout(
  id: string,
  payload: WorkoutPayload,
  client: ApiClient = api,
): Promise<WorkoutDetails> {
  return parseResponse(
    detailsSchema,
    await client.put(resourcePath('/workouts', id), payload),
  );
}

export async function fetchWorkouts(
  offset: number,
  limit: number = WORKOUTS_PAGE_SIZE,
  client: ApiClient = api,
): Promise<WorkoutList> {
  return parseResponse(
    listSchema,
    await client.get('/workouts', { offset, limit }),
  );
}

export async function fetchWorkout(
  id: string,
  client: ApiClient = api,
): Promise<WorkoutDetails> {
  return parseResponse(
    detailsSchema,
    await client.get(resourcePath('/workouts', id)),
  );
}

export async function saveWorkoutMedia(
  id: string,
  mediaIds: readonly string[],
  client: ApiClient = api,
): Promise<WorkoutDetails> {
  return parseResponse(
    detailsSchema,
    await client.put(`${resourcePath('/workouts', id)}/media`, { mediaIds }),
  );
}

export async function fetchUserWorkouts(
  userId: string,
  offset: number,
  limit: number = WORKOUTS_PAGE_SIZE,
  client: ApiClient = api,
): Promise<WorkoutList> {
  return parseResponse(
    listSchema,
    await client.get(`${resourcePath('/users', userId)}/workouts`, {
      offset,
      limit,
    }),
  );
}

export async function fetchUserWorkout(
  userId: string,
  id: string,
  client: ApiClient = api,
): Promise<WorkoutDetails> {
  return parseResponse(
    detailsSchema,
    await client.get(
      `${resourcePath('/users', userId)}${resourcePath('/workouts', id)}`,
    ),
  );
}

export async function fetchPostWorkout(
  postId: string,
  client: ApiClient = api,
): Promise<WorkoutDetails> {
  return parseResponse(
    detailsSchema,
    await client.get(`${resourcePath('/posts', postId)}/workout`),
  );
}

export async function deleteWorkout(
  id: string,
  client: ApiClient = api,
): Promise<void> {
  await client.delete(resourcePath('/workouts', id));
}

export async function fetchPreviousSets(
  exerciseIds: readonly string[],
  client: ApiClient = api,
): Promise<PreviousSetsResponse> {
  return parseResponse(
    previousSetsSchema,
    await client.get('/workouts/previous-sets', {
      exerciseIds: exerciseIds.join(','),
    }),
  );
}
