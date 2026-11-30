import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '@/entities/user';
import { useWorkoutList, WorkoutCard } from '@/entities/training';
import { TodayNutritionCard } from '@/features/nutrition/components/TodayNutritionCard';
import { Button, Card, ErrorState, Skeleton, Text } from '@/shared/ui';

export function HomePage() {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const list = useWorkoutList();
  const last = list.data?.pages[0]?.items[0];

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 pt-4 pb-8">
      <Text as="h1" size="2xl" weight="semibold">
        {user.data?.name
          ? t('home.greeting', { name: user.data.name })
          : t('home.title')}
      </Text>

      <TodayNutritionCard />

      <section className="flex flex-col gap-3">
        <Text as="h2" size="lg" weight="semibold">
          {t('home.lastWorkout')}
        </Text>

        {list.isPending ? (
          <Skeleton className="h-40 w-full rounded-xl" aria-hidden />
        ) : null}

        {list.isError ? (
          <ErrorState
            onRetry={() => {
              void list.refetch();
            }}
          />
        ) : null}

        {last ? <WorkoutCard workout={last} /> : null}

        {list.data && !last ? (
          <Card className="items-start">
            <div className="flex flex-col gap-1">
              <Text weight="medium">{t('home.emptyTitle')}</Text>
              <Text size="sm" tone="muted">
                {t('home.emptyHint')}
              </Text>
            </div>
            <Button asChild>
              <Link to="/training">{t('home.toTraining')}</Link>
            </Button>
          </Card>
        ) : null}
      </section>
    </main>
  );
}
