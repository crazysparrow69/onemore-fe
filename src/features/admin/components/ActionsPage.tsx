import { useTranslation } from 'react-i18next';
import type { AdminAction } from '@/features/admin/api/admin.service';
import { useAdminActions } from '@/features/admin/api/use-admin';
import { formatDateTime } from '@/features/admin/model/format';
import { Card, PagedList, ScreenHeader, Text } from '@/shared/ui';

function ActionRow({ action }: { action: AdminAction }) {
  const { t, i18n } = useTranslation();

  return (
    <Card gap="sm">
      <Text weight="medium">{t(`admin.actions.types.${action.action}`)}</Text>
      {action.targetLabel ? <Text size="sm">{action.targetLabel}</Text> : null}
      {action.note ? (
        <Text
          size="sm"
          tone="muted"
          className="break-words whitespace-pre-line"
        >
          {action.note}
        </Text>
      ) : null}
      <Text size="sm" tone="muted">
        {action.adminNickname
          ? `@${action.adminNickname}`
          : t('admin.actions.script')}{' '}
        · {formatDateTime(action.createdAt, i18n.language)}
      </Text>
    </Card>
  );
}

function ActionsPage() {
  const { t } = useTranslation();
  const actions = useAdminActions();

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t('admin.actions.title')} />
      <PagedList
        query={actions}
        skeletonClassName="h-20"
        renderItem={(action) => <ActionRow action={action} />}
        empty={<Text tone="muted">{t('admin.actions.empty')}</Text>}
      />
    </main>
  );
}

export { ActionsPage };
