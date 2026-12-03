import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBlockUser } from '@/features/admin/api/use-admin';
import { MAX_BLOCK_REASON } from '@/features/admin/model/admin.constants';
import { useAdminErrorToast } from '@/features/admin/model/use-admin-error';
import { toast } from '@/shared/lib';
import { BottomSheet, SheetActions, Text, Textarea } from '@/shared/ui';

function BlockSheet({
  userId,
  open,
  onOpenChange,
}: {
  userId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');
  const block = useBlockUser();
  const showError = useAdminErrorToast();

  const close = () => {
    onOpenChange(false);
    setReason('');
  };

  const confirm = () => {
    block.mutate(
      { userId, reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success(t('admin.users.blocked'));
          close();
        },
        onError: showError,
      },
    );
  };

  return (
    <BottomSheet
      compact
      open={open}
      onOpenChange={(next) => {
        if (next) {
          onOpenChange(true);
        } else {
          close();
        }
      }}
      title={t('admin.users.blockTitle')}
      footer={
        <SheetActions
          primaryVariant="destructive"
          secondary={{ label: t('common.cancel'), onClick: close }}
          primary={{
            label: t('admin.users.block'),
            onClick: confirm,
            loading: block.isPending,
          }}
        />
      }
    >
      <div className="flex flex-col gap-3">
        <Text tone="muted" size="sm">
          {t('admin.users.blockHint')}
        </Text>
        <Text as="label" htmlFor="block-reason" size="sm" tone="muted">
          {t('admin.users.reasonLabel')}
        </Text>
        <Textarea
          id="block-reason"
          value={reason}
          maxLength={MAX_BLOCK_REASON}
          onChange={(event) => {
            setReason(event.target.value);
          }}
        />
      </div>
    </BottomSheet>
  );
}

export { BlockSheet };
