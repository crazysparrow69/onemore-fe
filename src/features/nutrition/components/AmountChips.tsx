import { useTranslation } from 'react-i18next';
import type { AmountUnit } from '@/entities/nutrition';
import type { Units } from '@/entities/user';
import { amountLabel } from '@/features/nutrition/model/food-labels';
import type { AmountChip } from '@/features/nutrition/model/portion-form';
import { Button, Text } from '@/shared/ui';

function AmountChips({
  chips,
  unit,
  units,
  selected,
  onSelect,
}: {
  chips: readonly AmountChip[];
  unit: AmountUnit;
  units: Units;
  selected: number | null;
  onSelect: (amount: number) => void;
}) {
  const { t, i18n } = useTranslation();

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Button
          key={chip.amount}
          type="button"
          variant="option"
          size="chip"
          aria-pressed={selected === chip.amount}
          onClick={() => {
            onSelect(chip.amount);
          }}
        >
          {amountLabel(chip.amount, unit, units, t, i18n.language)}
          {chip.usual ? (
            <Text as="span" size="xs" tone="muted">
              {t('nutrition.portion.usual')}
            </Text>
          ) : null}
        </Button>
      ))}
    </div>
  );
}

export { AmountChips };
