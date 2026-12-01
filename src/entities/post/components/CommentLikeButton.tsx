import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Comment } from '@/entities/post/api/posts.service';
import { useToggleCommentLike } from '@/entities/post/api/use-posts';
import { useSocialErrorToast } from '@/entities/profile';
import { cn } from '@/shared/lib';
import { Button } from '@/shared/ui';

function CommentLikeButton({
  postId,
  comment,
}: {
  postId: string;
  comment: Comment;
}) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const like = useToggleCommentLike(postId, comment.id);

  const toggle = () => {
    like.mutate(!comment.likedByMe, {
      onError: showError,
    });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="none"
      className="min-h-11 w-11 flex-col gap-0.5 rounded-lg text-xs tabular-nums"
      aria-label={t('posts.likeComment')}
      aria-pressed={comment.likedByMe}
      onClick={toggle}
    >
      <Heart
        className={cn(
          'size-5',
          comment.likedByMe && 'fill-red-500 text-red-500',
        )}
        aria-hidden
      />
      {comment.likeCount > 0 ? comment.likeCount : null}
    </Button>
  );
}

export { CommentLikeButton };
