import { getRouteApi, Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '@/entities/user';
import {
  useAdminUser,
  useAdminUserPosts,
  useDeleteUser,
  useUnblockUser,
} from '@/features/admin/api/use-admin';
import type { AdminPost } from '@/features/admin/api/admin.service';
import { AdminUserAvatar } from '@/features/admin/components/AdminUserAvatar';
import { BlockSheet } from '@/features/admin/components/BlockSheet';
import { formatDateTime } from '@/features/admin/model/format';
import { useAdminErrorToast } from '@/features/admin/model/use-admin-error';
import { isApiError } from '@/shared/api';
import { toast } from '@/shared/lib';
import {
  Badge,
  Button,
  Card,
  ConfirmSheet,
  ErrorState,
  NotFoundState,
  PagedList,
  ScreenHeader,
  Skeleton,
  Stat,
  Text,
} from '@/shared/ui';

const route = getRouteApi('/admin/users/$userId');

function PostRow({ post }: { post: AdminPost }) {
  const { t, i18n } = useTranslation();

  return (
    <Button
      asChild
      variant="card"
      size="auto"
      fullWidth
      className="min-w-0 gap-3"
    >
      <Link to="/admin/posts/$postId" params={{ postId: post.id }}>
        <span className="flex min-w-0 flex-1 flex-col">
          <Text as="span" className="line-clamp-2 break-words">
            {post.text ?? post.workoutName ?? t('admin.posts.noText')}
          </Text>
          <Text as="span" size="sm" tone="muted">
            {formatDateTime(post.createdAt, i18n.language)}
          </Text>
        </span>
        {post.hidden ? <Badge>{t('admin.reports.hiddenBadge')}</Badge> : null}
      </Link>
    </Button>
  );
}

function UserPosts({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const posts = useAdminUserPosts(userId);

  return (
    <section className="flex flex-col gap-3">
      <Text as="h2" size="lg" weight="semibold">
        {t('admin.users.posts')}
      </Text>
      <PagedList
        query={posts}
        skeletonClassName="h-16"
        renderItem={(post) => <PostRow post={post} />}
        empty={<Text tone="muted">{t('admin.users.noPosts')}</Text>}
      />
    </section>
  );
}

function UserDetailsPage() {
  const { t, i18n } = useTranslation();
  const { userId } = route.useParams();
  const navigate = useNavigate();
  const me = useCurrentUser();
  const user = useAdminUser(userId);
  const unblock = useUnblockUser();
  const remove = useDeleteUser();
  const showError = useAdminErrorToast();
  const [blocking, setBlocking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isSelf = me.data?.id === userId;
  const protectedUser = isSelf || user.data?.role === 'admin';

  const unblockUser = () => {
    unblock.mutate(userId, {
      onSuccess: () => {
        toast.success(t('admin.users.unblocked'));
      },
      onError: showError,
    });
  };

  const deleteUser = () => {
    remove.mutate(userId, {
      onSuccess: () => {
        toast.success(t('admin.users.deleted'));
        setDeleting(false);
        void navigate({ to: '/admin/users', replace: true });
      },
      onError: (error) => {
        setDeleting(false);
        showError(error);
      },
    });
  };

  if (user.isPending) {
    return (
      <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        <ScreenHeader title={t('admin.users.details')} />
        <Skeleton className="h-40 w-full rounded-xl" aria-hidden />
      </main>
    );
  }
  if (user.isError) {
    const missing = isApiError(user.error) && user.error.status === 404;
    return (
      <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        <ScreenHeader title={t('admin.users.details')} />
        {missing ? (
          <NotFoundState message={t('admin.errors.notFound')}>
            <Link to="/admin/users">{t('admin.users.title')}</Link>
          </NotFoundState>
        ) : (
          <ErrorState
            onRetry={() => {
              void user.refetch();
            }}
          />
        )}
      </main>
    );
  }

  const { data } = user;

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={data.nickname ? `@${data.nickname}` : data.email} />

      <Card>
        <div className="flex items-center gap-3">
          <AdminUserAvatar user={data} size="lg" />
          <div className="flex min-w-0 flex-col">
            <Text weight="semibold" className="truncate">
              {data.name ?? data.nickname ?? data.email}
            </Text>
            <Text size="sm" tone="muted" className="truncate">
              {data.email}
            </Text>
            <div className="mt-1 flex gap-2">
              {data.role === 'admin' ? (
                <Badge>{t('admin.users.admin')}</Badge>
              ) : null}
              {data.blockedAt ? (
                <Badge className="bg-destructive/15 text-destructive">
                  {t('admin.users.blockedBadge')}
                </Badge>
              ) : null}
            </div>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          <Stat label={t('admin.users.registered')}>
            {formatDateTime(data.createdAt, i18n.language)}
          </Stat>
          <Stat label={t('admin.users.lastWorkout')}>
            {data.lastWorkoutAt
              ? formatDateTime(data.lastWorkoutAt, i18n.language)
              : t('admin.users.never')}
          </Stat>
          <Stat label={t('admin.users.language')}>
            {data.language.toUpperCase()}
          </Stat>
          <Stat label={t('admin.users.onboarded')}>
            {data.onboardedAt ? t('admin.yes') : t('admin.no')}
          </Stat>
        </dl>
      </Card>

      {data.blockedAt ? (
        <Card role="status">
          <Text weight="semibold" tone="danger">
            {t('admin.users.blockedSince', {
              date: formatDateTime(data.blockedAt, i18n.language),
            })}
          </Text>
          {data.blockedByNickname ? (
            <Text size="sm" tone="muted">
              {t('admin.users.blockedBy', { nickname: data.blockedByNickname })}
            </Text>
          ) : null}
          <Text size="sm">{data.blockReason ?? t('admin.users.noReason')}</Text>
        </Card>
      ) : null}

      <Card>
        <Text as="h2" weight="semibold">
          {t('admin.users.activity')}
        </Text>
        <dl className="grid grid-cols-2 gap-3">
          <Stat label={t('admin.users.counts.workouts')} numeric>
            {data.counts.workouts}
          </Stat>
          <Stat label={t('admin.users.counts.posts')} numeric>
            {data.counts.posts}
          </Stat>
          <Stat label={t('admin.users.counts.comments')} numeric>
            {data.counts.comments}
          </Stat>
          <Stat label={t('admin.users.counts.followers')} numeric>
            {data.counts.followers}
          </Stat>
          <Stat label={t('admin.users.counts.following')} numeric>
            {data.counts.following}
          </Stat>
          <Stat
            label={t('admin.users.counts.reportsAgainst')}
            numeric
            valueTone={data.counts.reportsAgainst > 0 ? 'warning' : undefined}
          >
            {data.counts.reportsAgainst}
          </Stat>
          <Stat label={t('admin.users.counts.reportsFiled')} numeric>
            {data.counts.reportsFiled}
          </Stat>
        </dl>
      </Card>

      {protectedUser ? (
        <Text size="sm" tone="muted">
          {t(isSelf ? 'admin.errors.selfAction' : 'admin.errors.targetIsAdmin')}
        </Text>
      ) : (
        <div className="flex flex-col gap-2">
          {data.blockedAt ? (
            <Button
              type="button"
              variant="secondary"
              loading={unblock.isPending}
              onClick={unblockUser}
            >
              {t('admin.users.unblock')}
            </Button>
          ) : (
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setBlocking(true);
              }}
            >
              {t('admin.users.block')}
            </Button>
          )}
          <Button
            type="button"
            variant="danger"
            onClick={() => {
              setDeleting(true);
            }}
          >
            {t('admin.users.delete')}
          </Button>
        </div>
      )}

      <UserPosts userId={userId} />

      <BlockSheet userId={userId} open={blocking} onOpenChange={setBlocking} />
      <ConfirmSheet
        open={deleting}
        onOpenChange={setDeleting}
        title={t('admin.users.deleteTitle', {
          name: data.nickname ?? data.email,
        })}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('admin.users.deleteConfirm')}
        pending={remove.isPending}
        onConfirm={deleteUser}
      >
        <div className="flex flex-col gap-2">
          <Text>
            {t('admin.users.deleteSummary', {
              workouts: data.counts.workouts,
              posts: data.counts.posts,
              comments: data.counts.comments,
            })}
          </Text>
          <Text tone="danger" size="sm">
            {t('admin.users.deleteWarning')}
          </Text>
        </div>
      </ConfirmSheet>
    </main>
  );
}

export { UserDetailsPage };
