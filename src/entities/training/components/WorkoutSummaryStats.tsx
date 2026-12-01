import { useTranslation } from 'react-i18next';
import type { WorkoutTotals } from '@/entities/training/api/workouts.service';
import { durationLabel, volumeLabel } from '@/entities/training/model/display';
import type { Units } from '@/entities/user';
import { cn } from '@/shared/lib';
import { Stat } from '@/shared/ui';

function WorkoutSummaryStats({
  totals,
  units,
  size,
  className,
}: {
  totals: WorkoutTotals;
  units: Units;
  size?: 'md';
  className?: string;
}) {
  const { t, i18n } = useTranslation();

  return (
    <dl className={cn('grid grid-cols-3 gap-3', className)}>
      <Stat label={t('workout.totalDuration')} valueSize={size}>
        {durationLabel(totals.durationS, t)}
      </Stat>
      <Stat label={t('workout.totalVolume')} valueSize={size}>
        {volumeLabel(totals.volumeKg, units, i18n.language, t)}
      </Stat>
      <Stat label={t('workout.totalSets')} valueSize={size}>
        {totals.setCount}
      </Stat>
    </dl>
  );
}

export { WorkoutSummaryStats };
