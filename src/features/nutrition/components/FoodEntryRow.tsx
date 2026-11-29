import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { FoodEntry } from '@/entities/nutrition/model/diary';
import { formatNumber } from '@/entities/training/model/format';
import type { Units } from '@/entities/user/api/current-user.service';
import { foodDetails } from '@/features/nutrition/model/food-labels';
import { Button } from '@/shared/ui/button';
import { Text } from '@/shared/ui/text';

function FoodEntryRow({ entry, units }: { entry: FoodEntry; units: Units }) {
  const { t, i18n } = useTranslation();
  const details = foodDetails(entry, units, t, i18n.language);

  return (
    <Button asChild variant="row" size="row" className="justify-between gap-3">
      <Link
        to="/nutrition/edit"
        search={{ date: entry.localDate, id: entry.id }}
      >
        <span className="flex min-w-0 flex-col">
          <Text as="span" className="truncate">
            {entry.name}
          </Text>
          {details ? (
            <Text as="span" size="sm" tone="muted" className="truncate">
              {details}
            </Text>
          ) : null}
        </span>
        <Text as="span" weight="medium" numeric className="shrink-0">
          {formatNumber(entry.caloriesKcal, i18n.language)}
        </Text>
      </Link>
    </Button>
  );
}

export { FoodEntryRow };
