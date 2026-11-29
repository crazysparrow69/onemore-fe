import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/entities/training/model/format';
import { Progress } from '@/shared/ui/progress';
import { Text } from '@/shared/ui/text';

function MacroStat({
  label,
  eaten,
  target,
}: {
  label: string;
  eaten: number;
  target: number | null;
}) {
  const { t, i18n } = useTranslation();
  const grams = t('target.gramsShort');
  const value = formatNumber(eaten, i18n.language);

  return (
    <div className="flex flex-col gap-1">
      <Text as="dt" size="sm" tone="muted">
        {label}
      </Text>
      <Text as="dd" size="sm" weight="medium" numeric>
        {target === null
          ? `${value} ${grams}`
          : `${value} / ${formatNumber(target, i18n.language)} ${grams}`}
      </Text>
      {target === null ? null : (
        <Progress
          size="sm"
          value={eaten}
          max={target}
          over={eaten > target}
          aria-label={label}
        />
      )}
    </div>
  );
}

export { MacroStat };
