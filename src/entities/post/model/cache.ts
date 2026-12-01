import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { postKeys } from '@/entities/post/api/posts.keys';
import type {
  Comment,
  CommentPage,
  Post,
  PostPage,
} from '@/entities/post/api/posts.service';
import type { Author } from '@/entities/profile';

const PREVIEW_LIKERS = 3;
const PREVIEW_COMMENTS = 2;

type CachedPosts = Post | InfiniteData<PostPage> | undefined;

function mapPages<Page extends { items: Item[] }, Item>(
  data: InfiniteData<Page>,
  change: (item: Item) => Item,
): InfiniteData<Page> {
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.map(change),
    })),
  };
}

export function patchCachedPosts(
  data: CachedPosts,
  postId: string,
  change: (post: Post) => Post,
): CachedPosts {
  if (data === undefined) {
    return data;
  }
  const apply = (post: Post) => (post.id === postId ? change(post) : post);
  return 'pages' in data ? mapPages(data, apply) : apply(data);
}

export function patchPost(
  queryClient: QueryClient,
  postId: string,
  change: (post: Post) => Post,
): void {
  queryClient.setQueriesData<CachedPosts>({ queryKey: postKeys.all }, (data) =>
    patchCachedPosts(data, postId, change),
  );
}

export function patchComment(
  queryClient: QueryClient,
  postId: string,
  commentId: string,
  change: (comment: Comment) => Comment,
): void {
  const apply = (comment: Comment) =>
    comment.id === commentId ? change(comment) : comment;
  queryClient.setQueryData<InfiniteData<CommentPage>>(
    postKeys.comments(postId),
    (data) => (data ? mapPages(data, apply) : data),
  );
  patchPost(queryClient, postId, (post) => ({
    ...post,
    topComments: post.topComments.map(apply),
  }));
}

export function withLike<T extends Pick<Post, 'likeCount' | 'likedByMe'>>(
  target: T & { likers?: Author[] },
  liked: boolean,
  viewer?: Author,
): T {
  if (target.likedByMe === liked) {
    return target;
  }
  const next = {
    ...target,
    likedByMe: liked,
    likeCount: target.likeCount + (liked ? 1 : -1),
  };
  if (!target.likers || !viewer) {
    return next;
  }
  const others = target.likers.filter((liker) => liker.id !== viewer.id);
  return {
    ...next,
    likers: liked ? [viewer, ...others].slice(0, PREVIEW_LIKERS) : others,
  };
}

function byLikesThenNewest(first: Comment, second: Comment): number {
  return (
    second.likeCount - first.likeCount ||
    second.createdAt.localeCompare(first.createdAt)
  );
}

export function withComment(post: Post, comment: Comment): Post {
  const others = post.topComments.filter((item) => item.id !== comment.id);
  return {
    ...post,
    commentCount: post.commentCount + 1,
    topComments: [...others, comment]
      .sort(byLikesThenNewest)
      .slice(0, PREVIEW_COMMENTS),
  };
}

export function withoutComment(post: Post, commentId: string): Post {
  return {
    ...post,
    commentCount: Math.max(0, post.commentCount - 1),
    topComments: post.topComments.filter((item) => item.id !== commentId),
  };
}
