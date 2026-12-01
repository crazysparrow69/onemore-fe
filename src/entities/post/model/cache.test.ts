import { describe, expect, it } from 'vitest';
import type { Comment, Post } from '@/entities/post/api/posts.service';
import {
  patchCachedPosts,
  withComment,
  withLike,
  withoutComment,
} from '@/entities/post/model/cache';

const author = (id: string) => ({
  id,
  nickname: id,
  name: null,
  avatar: null,
});

const post = (id: string): Post => ({
  id,
  author: author('ada'),
  isMine: false,
  text: 'hi',
  media: [],
  workout: null,
  likeCount: 2,
  commentCount: 0,
  likedByMe: false,
  likers: [author('a'), author('b'), author('c')],
  topComments: [],
  hidden: false,
  createdAt: '2026-11-30T10:00:00.000Z',
  editedAt: null,
});

const comment = (id: string, likeCount: number, minute: number): Comment => ({
  id,
  author: author('ada'),
  text: id,
  isMine: false,
  canDelete: false,
  likeCount,
  likedByMe: false,
  createdAt: `2026-11-30T10:0${String(minute)}:00.000Z`,
});

describe('post cache', () => {
  it('counts a like once, however many times it is applied', () => {
    const liked = withLike(withLike(post('p1'), true), true);
    expect(liked).toMatchObject({ likedByMe: true, likeCount: 3 });
    expect(withLike(liked, false)).toMatchObject({
      likedByMe: false,
      likeCount: 2,
    });
  });

  it('puts the viewer among three likers and takes them out again', () => {
    const liked = withLike(post('p1'), true, author('me'));
    expect(liked.likers.map((liker) => liker.id)).toEqual(['me', 'a', 'b']);
    expect(
      withLike(liked, false, author('me')).likers.map((liker) => liker.id),
    ).toEqual(['a', 'b']);
  });

  it('previews two comments, most liked first and then newest', () => {
    const result = [
      comment('old-liked', 3, 1),
      comment('older', 0, 2),
      comment('newer', 0, 3),
    ].reduce(withComment, post('p1'));
    expect(result.commentCount).toBe(3);
    expect(result.topComments.map((item) => item.id)).toEqual([
      'old-liked',
      'newer',
    ]);
    expect(withoutComment(result, 'old-liked')).toMatchObject({
      commentCount: 2,
      topComments: [{ id: 'newer' }],
    });
  });

  it('changes the post in a single entry and in a paged list', () => {
    const like = (item: Post) => withLike(item, true);
    expect(patchCachedPosts(post('p1'), 'p1', like)).toMatchObject({
      likeCount: 3,
    });
    const paged = {
      pageParams: [undefined],
      pages: [{ items: [post('p1'), post('p2')], nextCursor: null }],
    };
    expect(patchCachedPosts(paged, 'p2', like)).toMatchObject({
      pages: [{ items: [{ likeCount: 2 }, { likeCount: 3 }] }],
    });
    expect(patchCachedPosts(undefined, 'p1', like)).toBeUndefined();
  });
});
