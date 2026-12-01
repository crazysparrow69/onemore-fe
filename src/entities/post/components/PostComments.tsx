import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { Post } from '@/entities/post/api/posts.service';
import { CommentPreview } from '@/entities/post/components/CommentPreview';
import { initials, useCurrentUser } from '@/entities/user';
import { mediaUrl } from '@/entities/media';
import { Avatar } from '@/shared/ui';

function PostComments({ post }: { post: Post }) {
  const { t } = useTranslation();
  const user = useCurrentUser().data;

  return (
    <div className="flex flex-col gap-2">
      {post.topComments.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {post.topComments.map((comment) => (
            <li key={comment.id}>
              <CommentPreview postId={post.id} comment={comment} />
            </li>
          ))}
        </ul>
      ) : null}
      <Link
        to="/posts/$postId/comments"
        params={{ postId: post.id }}
        search={{ compose: true }}
        className="flex min-h-11 items-center gap-3 rounded-lg text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Avatar
          initials={user ? initials(user) : ''}
          src={user?.avatar ? mediaUrl(user.avatar, 'avatar_sm') : null}
        />
        {t('posts.addComment')}
      </Link>
    </div>
  );
}

export { PostComments };
