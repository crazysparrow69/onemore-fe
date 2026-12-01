import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToggleLike } from '@/entities/post/api/use-posts';
import type { Post } from '@/entities/post/api/posts.service';
import { useSocialErrorToast } from '@/entities/profile';
import { cn } from '@/shared/lib';
import { Button } from '@/shared/ui';

function PostLikeButton({
  post,
  showCount = false,
}: {
  post: Post;
  showCount?: boolean;
}) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const like = useToggleLike(post.id);

  const toggle = () => {
    like.mutate(!post.likedByMe, {
      onError: showError,
    });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="md"
      className="min-w-11 gap-1.5 px-2 tabular-nums"
      aria-label={t('posts.like')}
      aria-pressed={post.likedByMe}
      onClick={toggle}
    >
      <Heart
        className={cn('size-6', post.likedByMe && 'fill-red-500 text-red-500')}
        aria-hidden
      />
      {showCount && post.likeCount > 0 ? post.likeCount : null}
    </Button>
  );
}

export { PostLikeButton };
