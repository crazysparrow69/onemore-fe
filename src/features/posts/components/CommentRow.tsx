import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  type Comment,
  CommentLikeButton,
  CommentMeta,
  CommentText,
} from '@/entities/post';
import { UserAvatar } from '@/entities/profile';
import { cn, useLongPress } from '@/shared/lib';
import { Button } from '@/shared/ui';

function CommentRow({
  postId,
  comment,
  selected,
  onReply,
  onMenu,
}: {
  postId: string;
  comment: Comment;
  selected: boolean;
  onReply: (nickname: string) => void;
  onMenu: (comment: Comment) => void;
}) {
  const { t } = useTranslation();
  const hasActions = comment.canDelete || !comment.isMine;
  const openActions = () => {
    onMenu(comment);
  };
  const press = useLongPress(openActions);

  return (
    <article
      {...(hasActions ? press : {})}
      className={cn(
        '-mx-2 flex items-start gap-3 rounded-xl p-2 transition-colors [-webkit-touch-callout:none] select-none active:bg-accent/50',
        selected && 'bg-accent',
      )}
    >
      <Link
        to="/u/$nickname"
        params={{ nickname: comment.author.nickname }}
        aria-label={comment.author.nickname}
        className="shrink-0 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <UserAvatar user={comment.author} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <CommentMeta comment={comment} />
        <CommentText text={comment.text} />
        {comment.isMine ? null : (
          <Button
            type="button"
            variant="bare"
            size="none"
            className="min-h-9 self-start text-sm text-muted-foreground"
            onClick={() => {
              onReply(comment.author.nickname);
            }}
          >
            {t('posts.reply')}
          </Button>
        )}
        {hasActions ? (
          <Button
            type="button"
            variant="bare"
            size="none"
            className="sr-only self-start text-sm text-muted-foreground focus-visible:not-sr-only"
            onClick={openActions}
          >
            {t('posts.commentMenu')}
          </Button>
        ) : null}
      </div>
      <CommentLikeButton postId={postId} comment={comment} />
    </article>
  );
}

export { CommentRow };
