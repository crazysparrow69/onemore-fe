import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { FoodEntry, Meal } from '@/entities/nutrition/model/diary';
import { sumTotals } from '@/entities/nutrition/model/day-totals';
import type { Units } from '@/entities/user/api/current-user.service';
import { FoodEntryRow } from '@/features/nutrition/components/FoodEntryRow';
import { kcalLabel, mealLabel } from '@/features/nutrition/model/food-labels';
import { Card } from '@/shared/ui/card';
import { IconButton } from '@/shared/ui/icon-button';
import { Text } from '@/shared/ui/text';

function MealSection({
  meal,
  date,
  entries,
  units,
}: {
  meal: Meal;
  date: string;
  entries: readonly FoodEntry[];
  units: Units;
}) {
  const { t, i18n } = useTranslation();
  const name = mealLabel(t, meal);

  return (
    <Card as="section" gap="sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-2">
          <Text as="h2" size="lg" weight="semibold">
            {name}
          </Text>
          {entries.length > 0 ? (
            <Text as="span" size="sm" tone="muted" numeric>
              {kcalLabel(t, sumTotals(entries).caloriesKcal, i18n.language)}
            </Text>
          ) : null}
        </div>
        <IconButton asChild aria-label={t('nutrition.addTo', { meal: name })}>
          <Link to="/nutrition/add" search={{ date, meal }}>
            <Plus aria-hidden />
          </Link>
        </IconButton>
      </div>
      {entries.length > 0 ? (
        <ul>
          {entries.map((entry) => (
            <li key={entry.id}>
              <FoodEntryRow entry={entry} units={units} />
            </li>
          ))}
        </ul>
      ) : (
        <Text size="sm" tone="muted">
          {t('nutrition.mealEmpty')}
        </Text>
      )}
    </Card>
  );
}

export { MealSection };
