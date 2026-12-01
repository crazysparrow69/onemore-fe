import { describe, expect, it, vi } from 'vitest';
import {
  answerFollowRequest,
  fetchUserList,
  setBlocked,
  setFollowing,
} from '@/entities/profile/api/profile.service';
import type { ApiClient } from '@/shared/api/client';

function client() {
  const empty = { items: [], nextCursor: null };
  return {
    get: vi.fn(() => Promise.resolve<unknown>(empty)),
    post: vi.fn(() => Promise.resolve<unknown>(undefined)),
    put: vi.fn(() => Promise.resolve<unknown>(undefined)),
    patch: vi.fn(() => Promise.resolve<unknown>(undefined)),
    delete: vi.fn(() => Promise.resolve()),
  } satisfies ApiClient;
}

describe('profile service', () => {
  it.each([
    [{ kind: 'followers', userId: 'u1' }, '/users/u1/followers'],
    [{ kind: 'following', userId: 'u1' }, '/users/u1/following'],
    [{ kind: 'requests' }, '/me/follow-requests'],
    [{ kind: 'blocked' }, '/me/blocks'],
    [{ kind: 'likes', postId: 'p1' }, '/posts/p1/likes'],
  ] as const)('reads %o from %s', async (source, path) => {
    const api = client();
    await fetchUserList(source, 'next', api);
    expect(api.get).toHaveBeenCalledWith(path, { cursor: 'next' });
  });

  it('uses PUT to follow or block and DELETE to undo', async () => {
    const api = client();
    await setFollowing('u1', true, api);
    await setFollowing('u1', false, api);
    await setBlocked('u1', true, api);
    expect(api.put).toHaveBeenNthCalledWith(1, '/users/u1/follow', {});
    expect(api.delete).toHaveBeenCalledWith('/users/u1/follow');
    expect(api.put).toHaveBeenNthCalledWith(2, '/users/u1/block', {});
  });

  it('accepts or declines a follow request', async () => {
    const api = client();
    await answerFollowRequest('u1', true, api);
    await answerFollowRequest('u2', false, api);
    expect(api.post).toHaveBeenCalledWith('/me/follow-requests/u1/accept', {});
    expect(api.delete).toHaveBeenCalledWith('/me/follow-requests/u2');
  });
});
