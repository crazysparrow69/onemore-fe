import { useTranslation } from 'react-i18next';
import {
  REPORT_REASONS,
  type ReportInput,
  type ReportReason,
} from '@/entities/profile/api/profile.service';
import { useReport } from '@/entities/profile/api/use-profile';
import { useSocialErrorToast } from '@/entities/profile/model/use-social-error-toast';
import { toast } from '@/shared/lib';
import { ActionItem, ActionList, BottomSheet } from '@/shared/ui';

function ReportSheet({
  target,
  onClose,
}: {
  target: Omit<ReportInput, 'reason'> | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const report = useReport();

  function send(reason: ReportReason) {
    if (!target) {
      return;
    }
    report.mutate(
      { ...target, reason },
      {
        onSuccess: () => {
          toast.success(t('social.report.sent'));
        },
        onError: showError,
      },
    );
    onClose();
  }

  const closeSheet = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <BottomSheet
      compact
      open={target !== null}
      onOpenChange={closeSheet}
      title={t('social.report.title')}
    >
      <ActionList>
        {REPORT_REASONS.map((reason) => (
          <ActionItem
            key={reason}
            onClick={() => {
              send(reason);
            }}
          >
            {t(`social.report.reasons.${reason}`)}
          </ActionItem>
        ))}
      </ActionList>
    </BottomSheet>
  );
}

export { ReportSheet };
