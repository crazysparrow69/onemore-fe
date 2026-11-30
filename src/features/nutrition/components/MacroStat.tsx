import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/entities/training';
import {
  TEXT_TONES,
  type IntakeTone,
} from '@/features/nutrition/model/intake-tone';
import { Progress, Text } from '@/shared/ui';

function MacroStat({
  label,
  eaten,
  target,
  toneOf,
}: {
  label: string;
  eaten: number;
  target: number | null;
  toneOf: (eaten: number, target: number) => IntakeTone;
}) {
  const { t, i18n } = useTranslation();
  const grams = t('target.gramsShort');
  const value = formatNumber(eaten, i18n.language);
  const tone = target === null ? null : toneOf(eaten, target);

  return (
    <div className="flex flex-col gap-1">
      <Text as="dt" size="sm" tone="muted">
        {label}
      </Text>
      <Text
        as="dd"
        size="sm"
        weight="medium"
        tone={tone ? TEXT_TONES[tone] : 'default'}
        className="flex items-center gap-1"
        numeric
      >
        {tone === 'done' ? (
          <Check className="size-3.5 shrink-0" aria-hidden />
        ) : null}
        {target === null
          ? `${value} ${grams}`
          : `${value} / ${formatNumber(target, i18n.language)} ${grams}`}
      </Text>
      {target === null || tone === null ? null : (
        <Progress
          size="sm"
          value={eaten}
          max={target}
          tone={tone}
          aria-label={label}
        />
      )}
    </div>
  );
}

export { MacroStat };
