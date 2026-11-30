import { getRouteApi } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useDay, MEALS, type Day } from '@/entities/nutrition';
import { type Units, useCurrentUser } from '@/entities/user';
import { DayNav } from '@/features/nutrition/components/DayNav';
import { DaySummaryCard } from '@/features/nutrition/components/DaySummaryCard';
import { MealSection } from '@/features/nutrition/components/MealSection';
import { useDayDate } from '@/features/nutrition/model/use-day-date';
import { useDaySwipe } from '@/features/nutrition/model/use-day-swipe';
import { ErrorState, Skeleton } from '@/shared/ui';

const route = getRouteApi('/nutrition');

function DiarySkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <Skeleton className="h-44 w-full rounded-xl" />
      {MEALS.map((meal) => (
        <Skeleton key={meal} className="h-24 w-full rounded-xl" />
      ))}
    </div>
  );
}

function DiaryDay({ day, units }: { day: Day; units: Units }) {
  return (
    <div className="flex flex-col gap-4">
      <DaySummaryCard day={day} />
      {MEALS.map((meal) => (
        <MealSection
          key={meal}
          meal={meal}
          date={day.date}
          units={units}
          entries={day.entries.filter((entry) => entry.meal === meal)}
        />
      ))}
    </div>
  );
}

function DiaryPage() {
  const { t } = useTranslation();
  const search = route.useSearch();
  const { date, today } = useDayDate(search.date);
  const user = useCurrentUser();
  const day = useDay(date);
  const units = user.data?.units ?? 'kg';
  const swipe = useDaySwipe(date, today);

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8" {...swipe}>
      <DayNav date={date} today={today} />
      {day.isPending ? <DiarySkeleton /> : null}
      {day.isError ? (
        <ErrorState
          message={t('errors.generic.description')}
          onRetry={() => {
            void day.refetch();
          }}
        />
      ) : null}
      {day.data ? <DiaryDay day={day.data} units={units} /> : null}
    </main>
  );
}

export { DiaryPage };
