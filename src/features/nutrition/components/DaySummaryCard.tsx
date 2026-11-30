import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { Day } from '@/entities/nutrition';
import { CaloriesLeft } from '@/features/nutrition/components/CaloriesLeft';
import { MacroStat } from '@/features/nutrition/components/MacroStat';
import { limitTone, proteinTone } from '@/features/nutrition/model/intake-tone';
import { Button, Card, Text } from '@/shared/ui';

const MACROS = [
  { key: 'proteinG', label: 'target.protein', toneOf: proteinTone },
  { key: 'fatG', label: 'target.fat', toneOf: limitTone },
  { key: 'carbsG', label: 'target.carbs', toneOf: limitTone },
] as const;

function DaySummaryCard({ day }: { day: Day }) {
  const { t } = useTranslation();

  return (
    <Card as="section" className="gap-4">
      <CaloriesLeft day={day} />
      <dl className="grid grid-cols-3 gap-3">
        {MACROS.map(({ key, label, toneOf }) => (
          <MacroStat
            key={key}
            label={t(label)}
            eaten={day.totals[key]}
            target={day.target ? day.target[key] : null}
            toneOf={toneOf}
          />
        ))}
      </dl>
      {day.target ? null : (
        <div className="flex flex-col gap-3">
          <Text size="sm" tone="muted">
            {t('nutrition.noTarget')}
          </Text>
          <Button asChild variant="secondary">
            <Link to="/body/setup">{t('nutrition.setupTarget')}</Link>
          </Button>
        </div>
      )}
    </Card>
  );
}

export { DaySummaryCard };
