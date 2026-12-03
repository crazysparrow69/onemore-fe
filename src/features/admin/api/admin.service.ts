import { z } from 'zod';
import { photoSchema } from '@/entities/media';
import { api } from '@/entities/user';
import {
  cursorPageSchema,
  offsetPageSchema,
  parseResponse,
  resourcePath,
  type ApiClient,
} from '@/shared/api';
import {
  ADMIN_ACTIONS,
  ADMIN_TARGETS,
  DELETE_USER_TIMEOUT_MS,
  REPORT_REASONS,
  REPORT_RESOLUTIONS,
  type AdminUserFilter,
  type CatalogStatus,
  type ReportStatus,
} from '@/features/admin/model/admin.constants';

const statsSchema = z.object({
  users: z.number(),
  newUsers7d: z.number(),
  newUsers30d: z.number(),
  blockedUsers: z.number(),
  activeUsers7d: z.number(),
  workouts7d: z.number(),
  posts7d: z.number(),
  comments7d: z.number(),
  openReports: z.number(),
});

const userRowSchema = z.object({
  id: z.string(),
  email: z.string(),
  nickname: z.string().nullable(),
  name: z.string().nullable(),
  avatar: z.string().nullable(),
  role: z.enum(['user', 'admin']),
  blockedAt: z.string().nullable(),
  createdAt: z.string(),
});

const userDetailsSchema = userRowSchema.extend({
  language: z.string(),
  onboardedAt: z.string().nullable(),
  blockReason: z.string().nullable(),
  blockedByNickname: z.string().nullable(),
  lastWorkoutAt: z.string().nullable(),
  counts: z.object({
    workouts: z.number(),
    posts: z.number(),
    comments: z.number(),
    followers: z.number(),
    following: z.number(),
    reportsAgainst: z.number(),
    reportsFiled: z.number(),
  }),
});

const reportSchema = z.object({
  id: z.string(),
  targetType: z.enum(['post', 'comment', 'user']),
  targetId: z.string(),
  reason: z.enum(REPORT_REASONS),
  reporterNickname: z.string().nullable(),
  targetNickname: z.string().nullable(),
  targetText: z.string().nullable(),
  targetAuthorId: z.string().nullable(),
  targetPostId: z.string().nullable(),
  targetPhotos: z.array(z.string()),
  targetExists: z.boolean(),
  targetHidden: z.boolean(),
  sameTargetOpenCount: z.number(),
  resolution: z.enum(REPORT_RESOLUTIONS).nullable(),
  resolvedAt: z.string().nullable(),
  resolvedByNickname: z.string().nullable(),
  createdAt: z.string(),
});

const postSchema = z.object({
  id: z.string(),
  authorId: z.string(),
  authorNickname: z.string().nullable(),
  text: z.string().nullable(),
  media: z.array(photoSchema),
  workoutName: z.string().nullable(),
  likeCount: z.number(),
  commentCount: z.number(),
  hidden: z.boolean(),
  createdAt: z.string(),
});

const commentSchema = z.object({
  id: z.string(),
  postId: z.string(),
  authorId: z.string(),
  authorNickname: z.string().nullable(),
  text: z.string(),
  hidden: z.boolean(),
  createdAt: z.string(),
});

const commentListSchema = z.object({ items: z.array(commentSchema) });

const actionSchema = z.object({
  id: z.string(),
  action: z.enum(ADMIN_ACTIONS),
  adminNickname: z.string().nullable(),
  targetType: z.enum(ADMIN_TARGETS),
  targetId: z.string(),
  targetLabel: z.string().nullable(),
  note: z.string().nullable(),
  createdAt: z.string(),
});

const catalogItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  primaryMuscles: z.array(z.string()),
  equipment: z.string(),
  image: z.string().nullable(),
  curated: z.boolean(),
  archived: z.boolean(),
  usersCount: z.number(),
});

const translationSchema = z.object({
  name: z.string(),
  instructions: z.array(z.string()),
  aliases: z.array(z.string()),
});

const catalogDetailsSchema = z.object({
  id: z.string(),
  source: z.string(),
  type: z.string(),
  primaryMuscles: z.array(z.string()),
  secondaryMuscles: z.array(z.string()),
  equipment: z.string(),
  category: z.string().nullable(),
  force: z.string().nullable(),
  mechanic: z.string().nullable(),
  level: z.string().nullable(),
  photoId: z.string().nullable(),
  imageKeys: z.array(z.string()),
  translations: z.object({
    en: translationSchema.nullable(),
    uk: translationSchema.nullable(),
  }),
  curated: z.boolean(),
  archivedAt: z.string().nullable(),
  usersCount: z.number(),
  typeLocked: z.boolean(),
});

const userPageSchema = offsetPageSchema(userRowSchema);
const reportPageSchema = cursorPageSchema(reportSchema);
const postPageSchema = cursorPageSchema(postSchema);
const actionPageSchema = cursorPageSchema(actionSchema);
const catalogPageSchema = offsetPageSchema(catalogItemSchema);

export type AdminStats = z.infer<typeof statsSchema>;
export type AdminUserRow = z.infer<typeof userRowSchema>;
export type AdminUserDetails = z.infer<typeof userDetailsSchema>;
export type AdminReport = z.infer<typeof reportSchema>;
export type AdminPost = z.infer<typeof postSchema>;
export type AdminComment = z.infer<typeof commentSchema>;
export type AdminAction = z.infer<typeof actionSchema>;
export type CatalogItem = z.infer<typeof catalogItemSchema>;
export type CatalogDetails = z.infer<typeof catalogDetailsSchema>;
export type CatalogTranslation = z.infer<typeof translationSchema>;

export interface CatalogTranslationInput {
  name: string;
  instructions: string[];
  aliases: string[];
}

export interface CatalogInput {
  type: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string;
  category: string | null;
  force: string | null;
  mechanic: string | null;
  level: string | null;
  photoId: string | null;
  translations: { en: CatalogTranslationInput; uk: CatalogTranslationInput };
}

export const ADMIN_PAGE_SIZE = 30;

export async function fetchStats(client: ApiClient = api) {
  return parseResponse(statsSchema, await client.get('/admin/stats'));
}

export async function fetchReports(
  status: ReportStatus,
  cursor: string | undefined,
  client: ApiClient = api,
) {
  return parseResponse(
    reportPageSchema,
    await client.get('/admin/reports', { status, cursor }),
  );
}

export async function dismissReport(id: string, client: ApiClient = api) {
  await client.post(`${resourcePath('/admin/reports', id)}/resolve`, {});
}

export async function fetchUsers(
  query: string,
  filter: AdminUserFilter,
  offset: number,
  client: ApiClient = api,
) {
  return parseResponse(
    userPageSchema,
    await client.get('/admin/users', {
      query: query === '' ? undefined : query,
      filter,
      offset,
      limit: ADMIN_PAGE_SIZE,
    }),
  );
}

export async function fetchUser(userId: string, client: ApiClient = api) {
  return parseResponse(
    userDetailsSchema,
    await client.get(resourcePath('/admin/users', userId)),
  );
}

export async function blockUser(
  userId: string,
  reason: string,
  client: ApiClient = api,
) {
  await client.put(`${resourcePath('/admin/users', userId)}/block`, {
    reason,
  });
}

export async function unblockUser(userId: string, client: ApiClient = api) {
  await client.delete(`${resourcePath('/admin/users', userId)}/block`);
}

export async function deleteUser(userId: string, client: ApiClient = api) {
  await client.delete(resourcePath('/admin/users', userId), {
    timeoutMs: DELETE_USER_TIMEOUT_MS,
  });
}

export async function fetchUserPosts(
  userId: string,
  cursor: string | undefined,
  client: ApiClient = api,
) {
  return parseResponse(
    postPageSchema,
    await client.get(`${resourcePath('/admin/users', userId)}/posts`, {
      cursor,
    }),
  );
}

export async function fetchPost(postId: string, client: ApiClient = api) {
  return parseResponse(
    postSchema,
    await client.get(resourcePath('/admin/posts', postId)),
  );
}

export async function fetchComments(postId: string, client: ApiClient = api) {
  return parseResponse(
    commentListSchema,
    await client.get(`${resourcePath('/admin/posts', postId)}/comments`),
  );
}

export type ContentKind = 'post' | 'comment';

export async function setContentHidden(
  kind: ContentKind,
  id: string,
  hidden: boolean,
  client: ApiClient = api,
) {
  const collection = kind === 'post' ? '/admin/posts' : '/admin/comments';
  await client.post(
    `${resourcePath(collection, id)}/${hidden ? 'hide' : 'unhide'}`,
    {},
  );
}

export async function fetchActions(
  cursor: string | undefined,
  client: ApiClient = api,
) {
  return parseResponse(
    actionPageSchema,
    await client.get('/admin/actions', { cursor }),
  );
}

export async function fetchCatalog(
  query: string,
  status: CatalogStatus,
  offset: number,
  client: ApiClient = api,
) {
  return parseResponse(
    catalogPageSchema,
    await client.get('/admin/exercises', {
      q: query === '' ? undefined : query,
      status,
      offset,
      limit: ADMIN_PAGE_SIZE,
    }),
  );
}

export async function fetchCatalogExercise(
  id: string,
  client: ApiClient = api,
) {
  return parseResponse(
    catalogDetailsSchema,
    await client.get(resourcePath('/admin/exercises', id)),
  );
}

export async function saveCatalogExercise(
  id: string,
  input: CatalogInput,
  client: ApiClient = api,
) {
  return parseResponse(
    catalogDetailsSchema,
    await client.put(resourcePath('/admin/exercises', id), input),
  );
}

export async function archiveCatalogExercise(
  id: string,
  client: ApiClient = api,
) {
  await client.delete(resourcePath('/admin/exercises', id));
}

export async function restoreCatalogExercise(
  id: string,
  client: ApiClient = api,
) {
  await client.post(`${resourcePath('/admin/exercises', id)}/restore`, {});
}
