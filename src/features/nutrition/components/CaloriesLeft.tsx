import { useTranslation } from 'react-i18next';
import type { Day } from '@/entities/nutrition/model/diary';
import { formatNumber } from '@/entities/training/model/format';
import { kcalLabel } from '@/features/nutrition/model/food-labels';
import { Progress } from '@/shared/ui/progress';
import { Text } from '@/shared/ui/text';

function CaloriesLeft({ day }: { day: Day }) {
  const { t, i18n } = useTranslation();
  const { target, remaining, totals } = day;

  if (!target || !remaining) {
    return (
      <div className="flex flex-col">
        <Text size="sm" tone="muted">
          {t('nutrition.eaten')}
        </Text>
        <Text size="3xl" weight="semibold" numeric>
          {kcalLabel(t, totals.caloriesKcal, i18n.language)}
        </Text>
      </div>
    );
  }

  const over = remaining.caloriesKcal < 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col">
          <Text size="sm" tone="muted">
            {over ? t('nutrition.over') : t('nutrition.left')}
          </Text>
          <Text
            size="3xl"
            weight="semibold"
            tone={over ? 'danger' : 'default'}
            numeric
          >
            {kcalLabel(t, Math.abs(remaining.caloriesKcal), i18n.language)}
          </Text>
        </div>
        <Text size="sm" tone="muted" numeric className="pb-1">
          {t('nutrition.eatenOf', {
            eaten: formatNumber(totals.caloriesKcal, i18n.language),
            target: formatNumber(target.caloriesKcal, i18n.language),
          })}
        </Text>
      </div>
      <Progress
        value={totals.caloriesKcal}
        max={target.caloriesKcal}
        over={over}
        aria-label={t('nutrition.caloriesProgress')}
      />
    </div>
  );
}

export { CaloriesLeft };
