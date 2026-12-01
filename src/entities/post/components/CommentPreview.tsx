import { Link } from '@tanstack/react-router';
import type { Comment } from '@/entities/post/api/posts.service';
import { CommentLikeButton } from '@/entities/post/components/CommentLikeButton';
import { CommentMeta } from '@/entities/post/components/CommentMeta';
import { UserAvatar } from '@/entities/profile';
import { Text } from '@/shared/ui';

function CommentPreview({
  postId,
  comment,
}: {
  postId: string;
  comment: Comment;
}) {
  return (
    <div className="flex items-center gap-3">
      <UserAvatar user={comment.author} />
      <div className="flex min-w-0 flex-1 flex-col">
        <CommentMeta comment={comment} />
        <Link
          to="/posts/$postId/comments"
          params={{ postId }}
          className="outline-none focus-visible:underline"
        >
          <Text as="span" className="line-clamp-2 break-words">
            {comment.text}
          </Text>
        </Link>
      </div>
      <CommentLikeButton postId={postId} comment={comment} />
    </div>
  );
}

export { CommentPreview };
