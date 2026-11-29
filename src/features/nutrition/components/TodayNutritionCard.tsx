import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useDay } from '@/entities/nutrition/api/use-diary';
import { useToday } from '@/entities/user/api/use-today';
import { CaloriesLeft } from '@/features/nutrition/components/CaloriesLeft';
import { Card } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';
import { Text } from '@/shared/ui/text';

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
