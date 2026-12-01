import { z } from 'zod';
import { photoSchema } from '@/entities/media';
import { authorSchema } from '@/entities/profile';
import { api } from '@/entities/user';
import { setValuesSchema, totalsSchema } from '@/entities/training';
import {
  type ApiClient,
  cursorPageSchema,
  parseResponse,
  resourcePath,
  setFlag,
} from '@/shared/api';

export const MAX_POST_TEXT = 2200;
export const MAX_COMMENT_TEXT = 1000;

const workoutCardSchema = z.object({
  id: z.string(),
  name: z.string(),
  startedAt: z.string(),
  localDate: z.string(),
  summary: totalsSchema,
  exercises: z.array(
    z.object({
      exerciseId: z.string(),
      name: z.string(),
      setCount: z.number(),
      bestSet: setValuesSchema.nullable(),
    }),
  ),
});

const commentSchema = z.object({
  id: z.string(),
  author: authorSchema,
  text: z.string(),
  isMine: z.boolean(),
  canDelete: z.boolean(),
  likeCount: z.number(),
  likedByMe: z.boolean(),
  createdAt: z.string(),
});

const postSchema = z.object({
  id: z.string(),
  author: authorSchema,
  isMine: z.boolean(),
  text: z.string().nullable(),
  media: z.array(photoSchema),
  workout: workoutCardSchema.nullable(),
  likeCount: z.number(),
  commentCount: z.number(),
  likedByMe: z.boolean(),
  likers: z.array(authorSchema),
  topComments: z.array(commentSchema),
  hidden: z.boolean(),
  createdAt: z.string(),
  editedAt: z.string().nullable(),
});

const postPageSchema = cursorPageSchema(postSchema);

const commentPageSchema = cursorPageSchema(commentSchema);

export type Post = z.infer<typeof postSchema>;
export type PostPage = z.infer<typeof postPageSchema>;
export type PostWorkoutCard = z.infer<typeof workoutCardSchema>;
export type Comment = z.infer<typeof commentSchema>;
export type CommentPage = z.infer<typeof commentPageSchema>;

export interface PostInput {
  text: string | null;
  workoutId: string | null;
  mediaIds: string[];
}

export async function fetchFeed(
  cursor: string | undefined,
  client: ApiClient = api,
): Promise<PostPage> {
  return parseResponse(postPageSchema, await client.get('/feed', { cursor }));
}

export async function fetchUserPosts(
  userId: string,
  cursor: string | undefined,
  client: ApiClient = api,
): Promise<PostPage> {
  return parseResponse(
    postPageSchema,
    await client.get(`${resourcePath('/users', userId)}/posts`, { cursor }),
  );
}

export async function fetchPost(
  id: string,
  client: ApiClient = api,
): Promise<Post> {
  return parseResponse(
    postSchema,
    await client.get(resourcePath('/posts', id)),
  );
}

export async function savePost(
  id: string,
  input: PostInput,
  client: ApiClient = api,
): Promise<Post> {
  return parseResponse(
    postSchema,
    await client.put(resourcePath('/posts', id), input),
  );
}

export async function deletePost(
  id: string,
  client: ApiClient = api,
): Promise<void> {
  await client.delete(resourcePath('/posts', id));
}

export function setLiked(
  postId: string,
  liked: boolean,
  client: ApiClient = api,
): Promise<void> {
  return setFlag(client, `${resourcePath('/posts', postId)}/like`, liked);
}

export async function fetchComments(
  postId: string,
  cursor: string | undefined,
  client: ApiClient = api,
): Promise<CommentPage> {
  return parseResponse(
    commentPageSchema,
    await client.get(`${resourcePath('/posts', postId)}/comments`, { cursor }),
  );
}

function commentPath(postId: string, id: string): string {
  return `${resourcePath('/posts', postId)}${resourcePath('/comments', id)}`;
}

export async function addComment(
  postId: string,
  id: string,
  text: string,
  client: ApiClient = api,
): Promise<Comment> {
  return parseResponse(
    commentSchema,
    await client.put(commentPath(postId, id), { text }),
  );
}

export async function deleteComment(
  postId: string,
  id: string,
  client: ApiClient = api,
): Promise<void> {
  await client.delete(commentPath(postId, id));
}

export function setCommentLiked(
  postId: string,
  commentId: string,
  liked: boolean,
  client: ApiClient = api,
): Promise<void> {
  return setFlag(client, `${commentPath(postId, commentId)}/like`, liked);
}
