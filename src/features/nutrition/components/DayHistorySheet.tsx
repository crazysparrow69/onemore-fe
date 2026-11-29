import { useTranslation } from 'react-i18next';
import { useDayHistory } from '@/entities/nutrition/api/use-diary';
import { useCurrentUser } from '@/entities/user/api/use-auth';
import { DayHistoryRow } from '@/features/nutrition/components/DayHistoryRow';
import { localDate } from '@/shared/lib/local-date';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { ErrorState } from '@/shared/ui/error-state';
import { LoadMore } from '@/shared/ui/load-more';
import { Skeleton } from '@/shared/ui/skeleton';
import { Text } from '@/shared/ui/text';

function HistorySkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      {[0, 1, 2, 3].map((row) => (
        <Skeleton key={row} className="h-12 w-full rounded-xl" />
      ))}
    </div>
  );
}

function DayHistory({
  date,
  today,
  since,
  onClose,
}: {
  date: string;
  today: string;
  since: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const history = useDayHistory(today, since);

  if (history.isPending) {
    return <HistorySkeleton />;
  }

  if (history.isError) {
    return (
      <ErrorState
        message={t('errors.generic.description')}
        onRetry={() => {
          void history.refetch();
        }}
      />
    );
  }

  if (history.data.length === 0 && !history.hasNextPage) {
    return <Text tone="muted">{t('nutrition.history.empty')}</Text>;
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col">
        {history.data.map((day) => (
          <li key={day.date}>
            <DayHistoryRow
              day={day}
              today={today}
              current={day.date === date}
              onOpen={onClose}
            />
          </li>
        ))}
      </ul>
      {history.isFetchingNextPage ? <HistorySkeleton /> : null}
      {history.hasNextPage && !history.isFetchingNextPage ? (
        <LoadMore
          onVisible={() => {
            void history.fetchNextPage();
          }}
        />
      ) : null}
    </div>
  );
}

function DayHistorySheet({
  open,
  onOpenChange,
  date,
  today,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
  today: string;
}) {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const since = user.data
    ? localDate(new Date(user.data.createdAt), user.data.timeZone)
    : today;

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('nutrition.history.title')}
    >
      <DayHistory
        date={date}
        today={today}
        since={since}
        onClose={() => {
          onOpenChange(false);
        }}
      />
    </BottomSheet>
  );
}

export { DayHistorySheet };
