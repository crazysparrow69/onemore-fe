import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useGoal } from '@/entities/body';
import type { Day } from '@/entities/nutrition';
import { formatNumber } from '@/entities/training';
import { kcalLabel } from '@/features/nutrition/model/food-labels';
import {
  caloriesTone,
  TEXT_TONES,
} from '@/features/nutrition/model/intake-tone';
import { Progress, Text } from '@/shared/ui';

function CaloriesLeft({ day }: { day: Day }) {
  const { t, i18n } = useTranslation();
  const { target, remaining, totals } = day;
  const goal = useGoal();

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
  const tone = caloriesTone(
    totals.caloriesKcal,
    target.caloriesKcal,
    goal.data?.type,
  );
  const amount = kcalLabel(t, Math.abs(remaining.caloriesKcal), i18n.language);

  function statusLabel() {
    if (tone === 'done') {
      return over ? t('nutrition.doneOver') : t('nutrition.doneLeft');
    }
    if (tone === 'warning' && goal.data?.type !== 'gain') {
      return t('nutrition.slightlyOver');
    }
    return over ? t('nutrition.over') : t('nutrition.left');
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col">
          <Text size="sm" tone="muted" className="flex items-center gap-1">
            {tone === 'done' ? (
              <Check className="size-4 text-success" aria-hidden />
            ) : null}
            {statusLabel()}
          </Text>
          <Text size="3xl" weight="semibold" tone={TEXT_TONES[tone]} numeric>
            {amount}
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
        tone={tone}
        aria-label={t('nutrition.caloriesProgress')}
      />
    </div>
  );
}

export { CaloriesLeft };
