import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useDay } from '@/entities/nutrition';
import { useToday } from '@/entities/user';
import { CaloriesLeft } from '@/features/nutrition/components/CaloriesLeft';
import { Card, Skeleton, Text } from '@/shared/ui';

function TodayNutritionCard() {
  const { t } = useTranslation();
  const today = useToday()();
  const day = useDay(today);

  if (day.isError) {
    return null;
  }

  if (day.isPending) {
    return <Skeleton className="h-36 w-full rounded-xl" aria-hidden />;
  }

  return (
    <Card asChild interactive>
      <Link to="/nutrition">
        <Text as="h2" size="lg" weight="semibold">
          {t('nutrition.home.title')}
        </Text>
        <CaloriesLeft day={day.data} />
      </Link>
    </Card>
  );
}

export { TodayNutritionCard };
