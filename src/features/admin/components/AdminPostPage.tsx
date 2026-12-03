import { getRouteApi, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { mediaUrl } from '@/entities/media';
import {
  useAdminComments,
  useAdminPost,
  useSetContentHidden,
} from '@/features/admin/api/use-admin';
import type { AdminComment } from '@/features/admin/api/admin.service';
import { formatDateTime } from '@/features/admin/model/format';
import { useAdminErrorToast } from '@/features/admin/model/use-admin-error';
import { isApiError } from '@/shared/api';
import { toast } from '@/shared/lib';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  NotFoundState,
  ScreenHeader,
  Skeleton,
  Text,
} from '@/shared/ui';

const route = getRouteApi('/admin/posts/$postId');

function HideButton({
  kind,
  id,
  hidden,
}: {
  kind: 'post' | 'comment';
  id: string;
  hidden: boolean;
}) {
  const { t } = useTranslation();
  const mutation = useSetContentHidden();
  const showError = useAdminErrorToast();

  return (
    <Button
      type="button"
      variant={hidden ? 'secondary' : 'destructive'}
      size="sm"
      loading={mutation.isPending}
      onClick={() => {
        mutation.mutate(
          { kind, id, hidden: !hidden },
          {
            onSuccess: () => {
              toast.success(
                t(hidden ? 'admin.posts.shown' : 'admin.reports.hidden'),
              );
            },
            onError: showError,
          },
        );
      }}
    >
      {t(hidden ? 'admin.posts.unhide' : 'admin.reports.hide')}
    </Button>
  );
}

function CommentRow({ comment }: { comment: AdminComment }) {
  const { t, i18n } = useTranslation();

  return (
    <Card as="li" gap="sm">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          to="/admin/users/$userId"
          params={{ userId: comment.authorId }}
          className="font-medium text-primary"
        >
          @{comment.authorNickname ?? t('admin.deletedUser')}
        </Link>
        {comment.hidden ? (
          <Badge>{t('admin.reports.hiddenBadge')}</Badge>
        ) : null}
      </div>
      <Text className="break-words whitespace-pre-line">{comment.text}</Text>
      <Text size="sm" tone="muted">
        {formatDateTime(comment.createdAt, i18n.language)}
      </Text>
      <div>
        <HideButton kind="comment" id={comment.id} hidden={comment.hidden} />
      </div>
    </Card>
  );
}

function Comments({ postId }: { postId: string }) {
  const { t } = useTranslation();
  const comments = useAdminComments(postId);

  return (
    <section className="flex flex-col gap-3">
      <Text as="h2" size="lg" weight="semibold">
        {t('admin.posts.comments')}
      </Text>
      {comments.isPending ? (
        <Skeleton className="h-20 w-full rounded-xl" aria-hidden />
      ) : null}
      {comments.isError ? (
        <ErrorState
          onRetry={() => {
            void comments.refetch();
          }}
        />
      ) : null}
      {comments.data?.items.length === 0 ? (
        <Text tone="muted">{t('admin.posts.noComments')}</Text>
      ) : null}
      <ul className="flex flex-col gap-3">
        {comments.data?.items.map((comment) => (
          <CommentRow key={comment.id} comment={comment} />
        ))}
      </ul>
    </section>
  );
}

function AdminPostPage() {
  const { t, i18n } = useTranslation();
  const { postId } = route.useParams();
  const post = useAdminPost(postId);
  const data = post.data;

  if (post.isError) {
    const missing = isApiError(post.error) && post.error.status === 404;
    return (
      <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        <ScreenHeader title={t('admin.posts.title')} />
        {missing ? (
          <NotFoundState message={t('admin.errors.notFound')}>
            <Link to="/admin/reports">{t('admin.reports.title')}</Link>
          </NotFoundState>
        ) : (
          <ErrorState
            onRetry={() => {
              void post.refetch();
            }}
          />
        )}
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t('admin.posts.title')} />
      {data ? (
        <Card>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/admin/users/$userId"
              params={{ userId: data.authorId }}
              className="font-medium text-primary"
            >
              @{data.authorNickname ?? t('admin.deletedUser')}
            </Link>
            {data.hidden ? (
              <Badge>{t('admin.reports.hiddenBadge')}</Badge>
            ) : null}
          </div>
          <Text size="sm" tone="muted">
            {formatDateTime(data.createdAt, i18n.language)} ·{' '}
            {t('admin.posts.counters', {
              likes: data.likeCount,
              comments: data.commentCount,
            })}
          </Text>
          {data.text ? (
            <Text className="break-words whitespace-pre-line">{data.text}</Text>
          ) : null}
          {data.workoutName ? (
            <Text size="sm" tone="muted">
              {t('admin.posts.workout', { name: data.workoutName })}
            </Text>
          ) : null}
          {data.media.length > 0 ? (
            <ul className="grid grid-cols-2 gap-2">
              {data.media.map((photo) => (
                <li key={photo.id}>
                  <img
                    src={mediaUrl(photo.key, 'post_photo')}
                    alt=""
                    crossOrigin="anonymous"
                    loading="lazy"
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                </li>
              ))}
            </ul>
          ) : null}
          <div>
            <HideButton kind="post" id={data.id} hidden={data.hidden} />
          </div>
        </Card>
      ) : (
        <Skeleton className="h-40 w-full rounded-xl" aria-hidden />
      )}
      {data ? <Comments postId={postId} /> : null}
    </main>
  );
}

export { AdminPostPage };
