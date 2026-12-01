import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { postKeys } from '@/entities/post/api/posts.keys';
import {
  addComment,
  deleteComment,
  deletePost,
  fetchComments,
  fetchFeed,
  fetchPost,
  fetchUserPosts,
  type PostInput,
  savePost,
  setCommentLiked,
  setLiked,
  type Comment,
} from '@/entities/post/api/posts.service';
import {
  patchComment,
  patchPost,
  withComment,
  withLike,
  withoutComment,
} from '@/entities/post/model/cache';
import { useCurrentUser } from '@/entities/user';
import { cursorPaging } from '@/shared/api';
import { SOCIAL_KEY } from '@/shared/lib';

const POSTS_STALE_MS = 30_000;

export function useFeed() {
  return useInfiniteQuery({
    queryKey: postKeys.feed(),
    queryFn: ({ pageParam }) => fetchFeed(pageParam),
    staleTime: POSTS_STALE_MS,
    ...cursorPaging,
  });
}

export function useUserPosts(userId: string) {
  return useInfiniteQuery({
    queryKey: postKeys.byUser(userId),
    queryFn: ({ pageParam }) => fetchUserPosts(userId, pageParam),
    staleTime: POSTS_STALE_MS,
    ...cursorPaging,
  });
}

export function usePost(id: string) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => fetchPost(id),
  });
}

export function useSavePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { id: string; post: PostInput }) =>
      savePost(input.id, input.post),
    onSuccess: (post) => {
      queryClient.setQueryData(postKeys.detail(post.id), post);
      void queryClient.invalidateQueries({ queryKey: SOCIAL_KEY });
    },
  });
}

export function useDeletePost(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deletePost(id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: postKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: SOCIAL_KEY });
    },
  });
}

function useViewer() {
  const user = useCurrentUser().data;

  return user?.nickname
    ? {
        id: user.id,
        nickname: user.nickname,
        name: user.name,
        avatar: user.avatar,
      }
    : undefined;
}

export function useToggleLike(postId: string) {
  const queryClient = useQueryClient();
  const viewer = useViewer();

  return useMutation({
    scope: { id: `like-${postId}` },
    mutationFn: (liked: boolean) => setLiked(postId, liked),
    onMutate: async (liked) => {
      await queryClient.cancelQueries({ queryKey: postKeys.all });
      patchPost(queryClient, postId, (post) => withLike(post, liked, viewer));
    },
    onError: (_error, liked) => {
      patchPost(queryClient, postId, (post) => withLike(post, !liked, viewer));
    },
  });
}

export function useToggleCommentLike(postId: string, commentId: string) {
  const queryClient = useQueryClient();
  const apply = (liked: boolean) => {
    patchComment(queryClient, postId, commentId, (comment) =>
      withLike(comment, liked),
    );
  };

  return useMutation({
    scope: { id: `comment-like-${commentId}` },
    mutationFn: (liked: boolean) => setCommentLiked(postId, commentId, liked),
    onMutate: async (liked) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: postKeys.all }),
        queryClient.cancelQueries({ queryKey: postKeys.comments(postId) }),
      ]);
      apply(liked);
    },
    onError: (_error, liked) => {
      apply(!liked);
    },
  });
}

export function useComments(postId: string) {
  return useInfiniteQuery({
    queryKey: postKeys.comments(postId),
    queryFn: ({ pageParam }) => fetchComments(postId, pageParam),
    ...cursorPaging,
  });
}

export function useAddComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { id: string; text: string }) =>
      addComment(postId, input.id, input.text),
    onSuccess: (comment: Comment) => {
      patchPost(queryClient, postId, (post) => withComment(post, comment));
      return queryClient.invalidateQueries({
        queryKey: postKeys.comments(postId),
      });
    },
  });
}

export function useDeleteComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteComment(postId, id),
    onSuccess: async (_result, id) => {
      patchPost(queryClient, postId, (post) => withoutComment(post, id));
      await queryClient.invalidateQueries({
        queryKey: postKeys.comments(postId),
      });
      void queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
  });
}
