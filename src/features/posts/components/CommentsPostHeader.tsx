import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { type Post, PostLikeButton, PostLikes } from '@/entities/post';
import { UserLink } from '@/entities/profile';
import { Text } from '@/shared/ui';

function CommentsPostHeader({ post }: { post: Post }) {
  const { t, i18n } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(post.createdAt));
  const summary = post.text ?? post.workout?.name ?? t('posts.openPost');

  return (
    <section className="-mx-4 flex flex-col gap-2 border-b border-border px-4 pb-2">
      <div className="flex">
        <UserLink user={post.author} details={date} />
      </div>
      <Link
        to="/posts/$postId"
        params={{ postId: post.id }}
        className="flex min-h-11 items-center gap-3 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Text as="span" className="line-clamp-3 min-w-0 flex-1 break-words">
          {summary}
        </Text>
        <ChevronRight
          className="size-5 shrink-0 text-muted-foreground"
          aria-hidden
        />
      </Link>
      <div className="-ml-2 flex items-center gap-2">
        <PostLikeButton post={post} />
        <PostLikes post={post} summary="count" />
        <Text as="span" size="sm" tone="muted" className="ml-auto shrink-0">
          {t('posts.commentsCount', { count: post.commentCount })}
        </Text>
      </div>
    </section>
  );
}

export { CommentsPostHeader };
