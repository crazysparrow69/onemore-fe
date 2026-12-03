import { Link } from '@tanstack/react-router';
import {
  ChevronRight,
  Dumbbell,
  Flag,
  History,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdminStats } from '@/features/admin/api/use-admin';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  ScreenHeader,
  Skeleton,
  Stat,
  Text,
} from '@/shared/ui';

type AdminRoute =
  '/admin/reports' | '/admin/users' | '/admin/exercises' | '/admin/actions';

function NavRow({
  to,
  icon: Icon,
  label,
  badge,
}: {
  to: AdminRoute;
  icon: LucideIcon;
  label: string;
  badge?: number;
}) {
  return (
    <Button
      asChild
      variant="card"
      size="auto"
      fullWidth
      className="min-w-0 gap-3"
    >
      <Link to={to}>
        <Icon className="size-5 shrink-0" aria-hidden />
        <span className="flex-1">{label}</span>
        {badge ? <Badge shape="round">{badge}</Badge> : null}
        <ChevronRight
          className="size-5 shrink-0 text-muted-foreground"
          aria-hidden
        />
      </Link>
    </Button>
  );
}

function AdminHomePage() {
  const { t } = useTranslation();
  const stats = useAdminStats();
  const data = stats.data;

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t('admin.title')} />

      {stats.isError ? (
        <ErrorState
          onRetry={() => {
            void stats.refetch();
          }}
        />
      ) : null}
      {stats.isPending ? (
        <Skeleton className="h-40 w-full rounded-xl" aria-hidden />
      ) : null}
      {data ? (
        <Card>
          <Text as="h2" weight="semibold">
            {t('admin.stats.title')}
          </Text>
          <dl className="grid grid-cols-2 gap-3">
            <Stat label={t('admin.stats.users')} numeric>
              {data.users}
            </Stat>
            <Stat label={t('admin.stats.blocked')} numeric>
              {data.blockedUsers}
            </Stat>
            <Stat label={t('admin.stats.new7d')} numeric>
              {data.newUsers7d}
            </Stat>
            <Stat label={t('admin.stats.new30d')} numeric>
              {data.newUsers30d}
            </Stat>
            <Stat label={t('admin.stats.active7d')} numeric>
              {data.activeUsers7d}
            </Stat>
            <Stat label={t('admin.stats.workouts7d')} numeric>
              {data.workouts7d}
            </Stat>
            <Stat label={t('admin.stats.posts7d')} numeric>
              {data.posts7d}
            </Stat>
            <Stat label={t('admin.stats.comments7d')} numeric>
              {data.comments7d}
            </Stat>
          </dl>
        </Card>
      ) : null}

      <nav className="flex flex-col gap-2" aria-label={t('admin.title')}>
        <NavRow
          to="/admin/reports"
          icon={Flag}
          label={t('admin.reports.title')}
          badge={data?.openReports}
        />
        <NavRow to="/admin/users" icon={Users} label={t('admin.users.title')} />
        <NavRow
          to="/admin/exercises"
          icon={Dumbbell}
          label={t('admin.catalog.title')}
        />
        <NavRow
          to="/admin/actions"
          icon={History}
          label={t('admin.actions.title')}
        />
      </nav>
    </main>
  );
}

export { AdminHomePage };
