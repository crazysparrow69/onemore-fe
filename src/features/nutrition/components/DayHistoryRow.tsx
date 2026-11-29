import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { DaySummary } from '@/entities/nutrition/model/diary';
import { formatNumber } from '@/entities/training/model/format';
import { dayTitle } from '@/features/nutrition/model/day-title';
import { kcalLabel } from '@/features/nutrition/model/food-labels';
import { diarySearch } from '@/features/nutrition/model/search';
import { Button } from '@/shared/ui/button';
import { Text } from '@/shared/ui/text';

function DayHistoryRow({
  day,
  today,
  current,
  onOpen,
}: {
  day: DaySummary;
  today: string;
  current: boolean;
  onOpen: () => void;
}) {
  const { t, i18n } = useTranslation();
  const { totals, target } = day;
  const number = (value: number) => formatNumber(value, i18n.language);
  const over = target !== null && totals.caloriesKcal > target.caloriesKcal;

  return (
    <Button
      asChild
      variant="row"
      size="row"
      className="justify-between gap-3 aria-[current=page]:bg-accent"
    >
      <Link
        to="/nutrition"
        search={diarySearch(day.date, today)}
        aria-current={current ? 'page' : undefined}
        onClick={onOpen}
      >
        <span className="flex min-w-0 flex-col">
          <Text as="span" className="truncate">
            {dayTitle(t, day.date, today, i18n.language)}
          </Text>
          <Text as="span" size="sm" tone="muted" numeric className="truncate">
            {t('nutrition.macros', {
              protein: number(totals.proteinG),
              fat: number(totals.fatG),
              carbs: number(totals.carbsG),
            })}
          </Text>
        </span>
        <span className="flex shrink-0 flex-col items-end">
          <Text
            as="span"
            weight="medium"
            tone={over ? 'danger' : 'default'}
            numeric
          >
            {kcalLabel(t, totals.caloriesKcal, i18n.language)}
          </Text>
          {target ? (
            <Text as="span" size="sm" tone="muted" numeric>
              {t('nutrition.history.of', {
                target: number(target.caloriesKcal),
              })}
            </Text>
          ) : null}
        </span>
      </Link>
    </Button>
  );
}

export { DayHistoryRow };
