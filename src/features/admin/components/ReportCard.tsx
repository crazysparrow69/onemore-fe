import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mediaUrl } from '@/entities/media';
import {
  useDismissReport,
  useSetContentHidden,
} from '@/features/admin/api/use-admin';
import type { AdminReport } from '@/features/admin/api/admin.service';
import { BlockSheet } from '@/features/admin/components/BlockSheet';
import { POST_PREVIEW_PHOTOS } from '@/features/admin/model/admin.constants';
import { formatDateTime } from '@/features/admin/model/format';
import { useAdminErrorToast } from '@/features/admin/model/use-admin-error';
import { toast } from '@/shared/lib';
import { Badge, Button, Card, Text } from '@/shared/ui';

function reportedUserId(report: AdminReport): string | null {
  return report.targetType === 'user' ? report.targetId : report.targetAuthorId;
}

function ReportCard({ report }: { report: AdminReport }) {
  const { t, i18n } = useTranslation();
  const dismiss = useDismissReport();
  const hide = useSetContentHidden();
  const showError = useAdminErrorToast();
  const [blocking, setBlocking] = useState(false);
  const userId = reportedUserId(report);
  const postId =
    report.targetType === 'post' ? report.targetId : report.targetPostId;
  const open = report.resolvedAt === null;
  const canHide = open && report.targetType !== 'user' && report.targetExists;

  const dismissReport = () => {
    dismiss.mutate(report.id, {
      onSuccess: () => {
        toast.success(t('admin.reports.dismissed'));
      },
      onError: showError,
    });
  };

  const hideContent = () => {
    if (report.targetType === 'user') {
      return;
    }
    hide.mutate(
      { kind: report.targetType, id: report.targetId, hidden: true },
      {
        onSuccess: () => {
          toast.success(t('admin.reports.hidden'));
        },
        onError: showError,
      },
    );
  };

  return (
    <Card
      as="section"
      aria-label={t(`admin.reports.targets.${report.targetType}`)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{t(`social.report.reasons.${report.reason}`)}</Badge>
        <Badge>{t(`admin.reports.targets.${report.targetType}`)}</Badge>
        {report.targetHidden ? (
          <Badge>{t('admin.reports.hiddenBadge')}</Badge>
        ) : null}
        {open && report.sameTargetOpenCount > 1 ? (
          <Text as="span" size="sm" tone="warning">
            {t('admin.reports.sameTarget', {
              count: report.sameTargetOpenCount,
            })}
          </Text>
        ) : null}
      </div>

      <Text size="sm" tone="muted">
        {t('admin.reports.reporter', {
          nickname: report.reporterNickname ?? t('admin.deletedUser'),
        })}{' '}
        · {formatDateTime(report.createdAt, i18n.language)}
      </Text>

      {report.targetNickname ? (
        <Text weight="medium">@{report.targetNickname}</Text>
      ) : null}
      {report.targetText ? (
        <Text className="line-clamp-6 break-words whitespace-pre-line">
          {report.targetText}
        </Text>
      ) : null}
      {report.targetPhotos.length > 0 ? (
        <ul className="flex gap-2">
          {report.targetPhotos.slice(0, POST_PREVIEW_PHOTOS).map((key) => (
            <li key={key}>
              <img
                src={mediaUrl(key, 'post_thumb')}
                alt=""
                crossOrigin="anonymous"
                loading="lazy"
                className="size-16 rounded-lg object-cover"
              />
            </li>
          ))}
        </ul>
      ) : null}
      {report.targetExists ? null : (
        <Text size="sm" tone="muted">
          {t('admin.reports.gone')}
        </Text>
      )}

      {open ? null : (
        <Text size="sm" tone="muted">
          {report.resolution
            ? t(`admin.reports.resolutions.${report.resolution}`)
            : ''}
          {report.resolvedByNickname ? ` · @${report.resolvedByNickname}` : ''}
          {report.resolvedAt
            ? ` · ${formatDateTime(report.resolvedAt, i18n.language)}`
            : ''}
        </Text>
      )}

      <div className="flex flex-wrap gap-2">
        {postId && report.targetExists ? (
          <Button asChild variant="secondary" size="sm">
            <Link to="/admin/posts/$postId" params={{ postId }}>
              {t('admin.reports.openPost')}
            </Link>
          </Button>
        ) : null}
        {userId ? (
          <Button asChild variant="secondary" size="sm">
            <Link to="/admin/users/$userId" params={{ userId }}>
              {t('admin.reports.openUser')}
            </Link>
          </Button>
        ) : null}
      </div>

      {open ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={dismiss.isPending}
            onClick={dismissReport}
          >
            {t('admin.reports.dismiss')}
          </Button>
          {canHide && !report.targetHidden ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              loading={hide.isPending}
              onClick={hideContent}
            >
              {t('admin.reports.hide')}
            </Button>
          ) : null}
          {userId ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                setBlocking(true);
              }}
            >
              {t('admin.reports.blockAuthor')}
            </Button>
          ) : null}
        </div>
      ) : null}
      {userId ? (
        <BlockSheet
          userId={userId}
          open={blocking}
          onOpenChange={setBlocking}
        />
      ) : null}
    </Card>
  );
}

export { ReportCard };
