import { Link } from '@tanstack/react-router';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useGoal } from '@/entities/body';
import type { DaySummary } from '@/entities/nutrition';
import { formatNumber } from '@/entities/training';
import { dayTitle } from '@/features/nutrition/model/day-title';
import { kcalLabel } from '@/features/nutrition/model/food-labels';
import {
  caloriesTone,
  TEXT_TONES,
} from '@/features/nutrition/model/intake-tone';
import { diarySearch } from '@/features/nutrition/model/search';
import { Button, Text } from '@/shared/ui';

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
  const goal = useGoal();
  const tone =
    target === null
      ? null
      : caloriesTone(totals.caloriesKcal, target.caloriesKcal, goal.data?.type);
  const excess = target ? totals.caloriesKcal - target.caloriesKcal : 0;
  const showExcess = excess > 0 && (tone === 'warning' || tone === 'danger');

  function totalTone() {
    if (tone === null) {
      return 'default';
    }
    if (tone === 'progress' && day.date !== today) {
      return 'muted';
    }
    return TEXT_TONES[tone];
  }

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
            tone={totalTone()}
            className="flex items-center gap-1"
            numeric
          >
            {tone === 'done' ? <Check className="size-4" aria-hidden /> : null}
            {kcalLabel(t, totals.caloriesKcal, i18n.language)}
            {showExcess ? ` +${number(excess)}` : null}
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
