import { getRouteApi } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useAdminReports } from '@/features/admin/api/use-admin';
import { ReportCard } from '@/features/admin/components/ReportCard';
import {
  REPORT_STATUSES,
  type ReportStatus,
} from '@/features/admin/model/admin.constants';
import { PagedList, ScreenHeader, SegmentedControl, Text } from '@/shared/ui';

const route = getRouteApi('/admin/reports');

function ReportsPage() {
  const { t } = useTranslation();
  const { status = 'open' } = route.useSearch();
  const navigate = route.useNavigate();
  const reports = useAdminReports(status);

  const change = (value: ReportStatus) => {
    void navigate({
      search: value === 'open' ? {} : { status: value },
      replace: true,
    });
  };

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t('admin.reports.title')} />
      <SegmentedControl
        label={t('admin.reports.status')}
        hideLabel
        value={status}
        onChange={change}
        options={REPORT_STATUSES.map((value) => ({
          value,
          label: t(`admin.reports.statuses.${value}`),
        }))}
      />
      <PagedList
        query={reports}
        skeletonClassName="h-40"
        renderItem={(report) => <ReportCard report={report} />}
        empty={
          <Text tone="muted">
            {t(
              status === 'open'
                ? 'admin.reports.emptyOpen'
                : 'admin.reports.emptyResolved',
            )}
          </Text>
        }
      />
    </main>
  );
}

export { ReportsPage };
