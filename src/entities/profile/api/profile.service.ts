import { z } from 'zod';
import { api } from '@/entities/user';
import {
  type ApiClient,
  cursorPageSchema,
  parseResponse,
  resourcePath,
  setFlag,
} from '@/shared/api';

export const FOLLOW_STATES = ['none', 'requested', 'following'] as const;
export type FollowState = (typeof FOLLOW_STATES)[number];

export const authorSchema = z.object({
  id: z.string(),
  nickname: z.string(),
  name: z.string().nullable(),
  avatar: z.string().nullable(),
});

const userCardSchema = authorSchema.extend({
  isMe: z.boolean(),
  follow: z.enum(FOLLOW_STATES),
});

const userCardPageSchema = cursorPageSchema(userCardSchema);

const profileSchema = authorSchema.extend({
  bio: z.string().nullable(),
  isMe: z.boolean(),
  isPrivate: z.boolean(),
  follow: z.enum(FOLLOW_STATES),
  followsMe: z.boolean(),
  blockedByMe: z.boolean(),
  canViewPosts: z.boolean(),
  canViewWorkouts: z.boolean(),
  postsCount: z.number(),
  followersCount: z.number(),
  followingCount: z.number(),
  followRequestsCount: z.number(),
});

export type Author = z.infer<typeof authorSchema>;
export type UserCard = z.infer<typeof userCardSchema>;
export type UserCardPage = z.infer<typeof userCardPageSchema>;
export type Profile = z.infer<typeof profileSchema>;

export type UserListSource =
  | { kind: 'followers' | 'following'; userId: string }
  | { kind: 'requests' | 'blocked' }
  | { kind: 'likes'; postId: string };

export const REPORT_REASONS = [
  'spam',
  'abuse',
  'inappropriate',
  'other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export interface ReportInput {
  targetType: 'post' | 'comment' | 'user';
  targetId: string;
  reason: ReportReason;
}

function userListPath(source: UserListSource): string {
  switch (source.kind) {
    case 'followers':
    case 'following':
      return `${resourcePath('/users', source.userId)}/${source.kind}`;
    case 'requests':
      return '/me/follow-requests';
    case 'blocked':
      return '/me/blocks';
    case 'likes':
      return `${resourcePath('/posts', source.postId)}/likes`;
  }
}

export async function fetchUserList(
  source: UserListSource,
  cursor: string | undefined,
  client: ApiClient = api,
): Promise<UserCardPage> {
  return parseResponse(
    userCardPageSchema,
    await client.get(userListPath(source), { cursor }),
  );
}

export async function searchUsers(
  query: string,
  cursor: string | undefined,
  client: ApiClient = api,
): Promise<UserCardPage> {
  return parseResponse(
    userCardPageSchema,
    await client.get('/users', { query, cursor }),
  );
}

export async function fetchProfile(
  nickname: string,
  client: ApiClient = api,
): Promise<Profile> {
  return parseResponse(
    profileSchema,
    await client.get(resourcePath('/users', nickname)),
  );
}

export function setFollowing(
  userId: string,
  follow: boolean,
  client: ApiClient = api,
): Promise<void> {
  return setFlag(client, `${resourcePath('/users', userId)}/follow`, follow);
}

export function setBlocked(
  userId: string,
  blocked: boolean,
  client: ApiClient = api,
): Promise<void> {
  return setFlag(client, `${resourcePath('/users', userId)}/block`, blocked);
}

export async function answerFollowRequest(
  userId: string,
  accept: boolean,
  client: ApiClient = api,
): Promise<void> {
  const path = resourcePath('/me/follow-requests', userId);
  if (accept) {
    await client.post(`${path}/accept`, {});
  } else {
    await client.delete(path);
  }
}

export async function removeFollower(
  userId: string,
  client: ApiClient = api,
): Promise<void> {
  await client.delete(resourcePath('/me/followers', userId));
}

export async function sendReport(
  input: ReportInput,
  client: ApiClient = api,
): Promise<void> {
  await client.post('/reports', input);
}
