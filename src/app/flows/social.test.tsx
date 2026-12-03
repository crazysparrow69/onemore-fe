import { QueryClient } from '@tanstack/react-query';
import { createMemoryHistory } from '@tanstack/react-router';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { createAppRouter } from '@/app/router';
import {
  addComment,
  deleteComment,
  fetchComments,
  fetchFeed,
  fetchPost,
  savePost,
  setCommentLiked,
  setLiked,
  type Comment,
  type Post,
} from '@/entities/post/api/posts.service';
import {
  fetchProfile,
  setFollowing,
  type Profile,
} from '@/entities/profile/api/profile.service';
import {
  fetchWorkout,
  saveWorkoutMedia,
  type WorkoutDetails,
} from '@/entities/training/api/workouts.service';
import {
  fetchCurrentUser,
  type CurrentUser,
} from '@/entities/user/api/current-user.service';
import { ApiError } from '@/shared/api/error';
import { i18n } from '@/shared/i18n';

vi.mock('@/entities/user/api/auth.service', () => ({
  getSession: vi.fn(() => Promise.resolve({ email: 'ada@example.com' })),
  signOut: vi.fn(() => Promise.resolve()),
  getAccessToken: vi.fn(() => Promise.resolve(null)),
  refreshAccessToken: vi.fn(() => Promise.resolve(null)),
}));

vi.mock('@/entities/user/api/current-user.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/user/api/current-user.service')
  >()),
  fetchCurrentUser: vi.fn(),
}));

vi.mock('@/entities/post/api/posts.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/post/api/posts.service')
  >()),
  addComment: vi.fn(),
  deleteComment: vi.fn(),
  fetchComments: vi.fn(),
  fetchFeed: vi.fn(),
  fetchPost: vi.fn(),
  savePost: vi.fn(),
  setCommentLiked: vi.fn(),
  setLiked: vi.fn(),
}));

vi.mock('@/entities/profile/api/profile.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/profile/api/profile.service')
  >()),
  fetchProfile: vi.fn(),
  setFollowing: vi.fn(),
}));

vi.mock('@/entities/training/api/workouts.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/entities/training/api/workouts.service')
  >()),
  fetchWorkout: vi.fn(),
  saveWorkoutMedia: vi.fn(),
}));

const user: CurrentUser = {
  id: 'user-1',
  email: 'ada@example.com',
  name: 'Ada',
  nickname: 'ada',
  role: 'user',
  language: 'en',
  units: 'kg',
  timeZone: 'Europe/Kyiv',
  avatar: null,
  bio: null,
  profileVisibility: 'public',
  workoutsVisibility: 'followers',
  onboardedAt: '2026-11-01T10:00:00.000Z',
  blockedAt: null,
  blockReason: null,
  createdAt: '2026-01-01T00:00:00.000Z',
};

const post: Post = {
  id: '019a0000-0000-7000-8000-0000000000a1',
  author: { id: 'user-2', nickname: 'bohdan', name: null, avatar: null },
  isMine: false,
  text: 'Leg day',
  media: [],
  workout: null,
  likeCount: 0,
  commentCount: 0,
  likedByMe: false,
  likers: [],
  topComments: [],
  hidden: false,
  createdAt: '2026-11-30T10:00:00.000Z',
  editedAt: null,
};

const comment: Comment = {
  id: '019a0000-0000-7000-8000-0000000000c1',
  author: { id: 'user-3', nickname: 'vlad', name: null, avatar: null },
  text: 'Strong',
  isMine: false,
  canDelete: false,
  likeCount: 0,
  likedByMe: false,
  createdAt: '2026-11-30T11:00:00.000Z',
};

const profile: Profile = {
  id: 'user-2',
  nickname: 'bohdan',
  name: null,
  avatar: null,
  bio: null,
  isMe: false,
  isPrivate: true,
  follow: 'none',
  followsMe: false,
  blockedByMe: false,
  canViewPosts: false,
  canViewWorkouts: false,
  postsCount: 3,
  followersCount: 1,
  followingCount: 1,
  followRequestsCount: 0,
};

const photo = (id: string) => ({
  id,
  key: `test/u/user-1/post_photo/${id}`,
  width: 800,
  height: 600,
});

const workout: WorkoutDetails = {
  id: '019a0000-0000-7000-8000-0000000000b1',
  name: 'Push day',
  notes: null,
  templateId: null,
  startedAt: '2026-11-26T10:00:00.000Z',
  endedAt: '2026-11-26T11:00:00.000Z',
  localDate: '2026-11-26',
  timeZone: 'Europe/Kyiv',
  summary: { durationS: 3600, volumeKg: 480, setCount: 1, exerciseCount: 1 },
  exercises: [],
  media: [photo('first'), photo('second')],
};

async function renderAt(path: string) {
  const history = createMemoryHistory({ initialEntries: [path] });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createAppRouter(history, client);
  await router.load();
  render(<App router={router} queryClient={client} />);
  return history;
}

describe('social', () => {
  beforeEach(async () => {
    vi.stubEnv('VITE_CLOUDINARY_CLOUD_NAME', 'test-cloud');
    await i18n.changeLanguage('en');
    vi.mocked(fetchCurrentUser).mockResolvedValue(user);
    vi.mocked(fetchFeed).mockResolvedValue({
      items: [post],
      nextCursor: null,
    });
    vi.mocked(setLiked).mockResolvedValue();
    vi.mocked(setCommentLiked).mockResolvedValue();
    vi.mocked(fetchPost).mockResolvedValue(post);
    vi.mocked(fetchComments).mockResolvedValue({
      items: [comment],
      nextCursor: null,
    });
    vi.mocked(addComment).mockResolvedValue({ ...comment, isMine: true });
    vi.mocked(deleteComment).mockResolvedValue();
    vi.mocked(setFollowing).mockResolvedValue();
    vi.mocked(fetchProfile).mockResolvedValue(profile);
    vi.mocked(fetchWorkout).mockResolvedValue(workout);
    vi.mocked(savePost).mockResolvedValue({ ...post, isMine: true });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  it('shows a like at once and sends it', async () => {
    await renderAt('/');
    const like = await screen.findByRole('button', { name: 'Like' });

    fireEvent.click(like);

    await waitFor(() => {
      expect(like.getAttribute('aria-pressed')).toBe('true');
    });
    expect(setLiked).toHaveBeenCalledWith(post.id, true);
    expect(like.textContent).toBe('1');
  });

  it('takes the like back when the server refuses it', async () => {
    vi.mocked(setLiked).mockRejectedValue(
      new ApiError(409, 'NICKNAME_REQUIRED', 'internal'),
    );
    await renderAt('/');
    const like = await screen.findByRole('button', { name: 'Like' });

    fireEvent.click(like);

    await waitFor(() => {
      expect(setLiked).toHaveBeenCalled();
      expect(like.getAttribute('aria-pressed')).toBe('false');
    });
    expect(like.textContent).toBe('');
  });

  it('likes a comment from the preview under the post', async () => {
    vi.mocked(fetchFeed).mockResolvedValue({
      items: [{ ...post, commentCount: 1, topComments: [comment] }],
      nextCursor: null,
    });
    await renderAt('/');
    const like = await screen.findByRole('button', {
      name: 'Like the comment',
    });

    fireEvent.click(like);

    await waitFor(() => {
      expect(like.getAttribute('aria-pressed')).toBe('true');
    });
    expect(setCommentLiked).toHaveBeenCalledWith(post.id, comment.id, true);
    expect(like.textContent).toBe('1');
  });

  it('opens the comments with the input from the post card', async () => {
    const history = await renderAt('/');

    fireEvent.click(await screen.findByRole('link', { name: /Add a comment/ }));

    const input = await screen.findByRole('textbox', { name: 'Comment' });
    expect(history.location.pathname).toBe(`/posts/${post.id}/comments`);
    expect(document.activeElement).toBe(input);
    expect(screen.getByRole('navigation')).toBeTruthy();
  });

  it('addresses a reply and adds a quick reaction before sending', async () => {
    await renderAt(`/posts/${post.id}/comments`);

    fireEvent.click(await screen.findByRole('button', { name: 'Reply' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add 🔥' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => {
      expect(addComment).toHaveBeenCalled();
    });
    expect(vi.mocked(addComment).mock.calls[0]?.[2]).toBe('@vlad 🔥');
  });

  it('deletes an own comment from the sheet opened by holding it', async () => {
    vi.mocked(fetchComments).mockResolvedValue({
      items: [{ ...comment, isMine: true, canDelete: true }],
      nextCursor: null,
    });
    await renderAt(`/posts/${post.id}/comments`);

    fireEvent.contextMenu(await screen.findByText('Strong'));
    const sheet = await screen.findByRole('dialog');
    fireEvent.click(
      within(sheet).getByRole('button', { name: 'Delete comment' }),
    );

    await waitFor(() => {
      expect(deleteComment).toHaveBeenCalledWith(post.id, comment.id);
    });
  });

  it('does not ask for posts of a closed profile and sends a follow', async () => {
    await renderAt('/u/bohdan');

    fireEvent.click(await screen.findByRole('button', { name: 'Follow' }));

    await waitFor(() => {
      expect(setFollowing).toHaveBeenCalledWith('user-2', true);
    });
    expect(screen.queryByRole('link', { name: /Followers/ })).toBeNull();
  });

  it('drops a workout photo from the post without touching the workout', async () => {
    const history = await renderAt(`/posts/new?workoutId=${workout.id}`);

    fireEvent.click(await screen.findByRole('button', { name: 'Photo 1' }));
    const sheet = await screen.findByRole('dialog');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Remove' }));
    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));

    await waitFor(() => {
      expect(savePost).toHaveBeenCalled();
    });
    expect(vi.mocked(savePost).mock.calls[0]?.[1]).toEqual({
      text: null,
      workoutId: workout.id,
      mediaIds: ['second'],
    });
    expect(saveWorkoutMedia).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(history.location.pathname).toBe('/');
    });
  });

  it('does not offer to publish an empty post', async () => {
    await renderAt('/posts/new');

    const publish = await screen.findByRole('button', { name: 'Publish' });

    expect(publish.hasAttribute('disabled')).toBe(true);
    fireEvent.change(screen.getByRole('textbox', { name: 'Post text' }), {
      target: { value: 'hello' },
    });
    expect(publish.hasAttribute('disabled')).toBe(false);
  });
});
