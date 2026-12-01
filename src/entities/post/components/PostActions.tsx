import { Link } from '@tanstack/react-router';
import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Post } from '@/entities/post/api/posts.service';
import { PostLikeButton } from '@/entities/post/components/PostLikeButton';
import { Button } from '@/shared/ui';

function PostActions({ post }: { post: Post }) {
  const { t } = useTranslation();

  return (
    <div className="-mx-2 flex items-center gap-2">
      <PostLikeButton post={post} showCount />
      <Button
        asChild
        variant="ghost"
        size="md"
        className="min-w-11 gap-1.5 px-2 tabular-nums"
      >
        <Link
          to="/posts/$postId/comments"
          params={{ postId: post.id }}
          aria-label={t('posts.comments', { count: post.commentCount })}
        >
          <MessageCircle className="size-6" aria-hidden />
          {post.commentCount > 0 ? post.commentCount : null}
        </Link>
      </Button>
    </div>
  );
}

export { PostActions };
