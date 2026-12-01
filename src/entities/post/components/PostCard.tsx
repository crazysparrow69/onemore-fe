import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { Post } from '@/entities/post/api/posts.service';
import { PostActions } from '@/entities/post/components/PostActions';
import { PostComments } from '@/entities/post/components/PostComments';
import { PostLikes } from '@/entities/post/components/PostLikes';
import { PostMenu } from '@/entities/post/components/PostMenu';
import { PostPhotos } from '@/entities/post/components/PostPhotos';
import { PostWorkoutSummary } from '@/entities/post/components/PostWorkoutSummary';
import { postTimeLabel } from '@/entities/post/model/time-label';
import { UserLink } from '@/entities/profile';
import { cn } from '@/shared/lib';
import { Card, Text } from '@/shared/ui';

function PostCard({
  post,
  expanded = false,
  onDeleted,
}: {
  post: Post;
  expanded?: boolean;
  onDeleted?: () => void;
}) {
  const { t, i18n } = useTranslation();
  const time = postTimeLabel(post.createdAt, i18n.language);
  const details = post.editedAt ? `${time} · ${t('posts.edited')}` : time;

  return (
    <Card as="section">
      <header className="flex items-center gap-2">
        <UserLink user={post.author} details={details} />
        <PostMenu post={post} onDeleted={onDeleted} />
      </header>
      {post.hidden ? (
        <Text size="sm" tone="warning">
          {t('posts.hidden')}
        </Text>
      ) : null}
      {post.text ? (
        <Link
          to="/posts/$postId"
          params={{ postId: post.id }}
          className={cn(
            'break-words whitespace-pre-wrap outline-none focus-visible:underline',
            !expanded && 'line-clamp-6',
          )}
        >
          {post.text}
        </Link>
      ) : null}
      {post.media.length > 0 ? <PostPhotos photos={post.media} /> : null}
      {post.workout ? (
        <PostWorkoutSummary postId={post.id} workout={post.workout} />
      ) : null}
      <div className="flex flex-col gap-1">
        <PostActions post={post} />
        <PostLikes post={post} summary="names" />
      </div>
      <PostComments post={post} />
    </Card>
  );
}

export { PostCard };
