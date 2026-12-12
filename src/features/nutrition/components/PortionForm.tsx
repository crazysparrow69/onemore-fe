import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  displayUnit,
  MAX_AMOUNT,
  MEALS,
  MIN_AMOUNT,
  toPortion,
  totalsOf,
  type PortionSource,
} from '@/entities/nutrition';
import type { Units } from '@/entities/user';
import { AmountChips } from '@/features/nutrition/components/AmountChips';
import {
  kcalLabel,
  macrosLabel,
  mealLabel,
} from '@/features/nutrition/model/food-labels';
import { portionAmount } from '@/features/nutrition/model/food-form';
import {
  portionFormSchema,
  type AmountChip,
  type PortionFormResult,
  type PortionFormValues,
} from '@/features/nutrition/model/portion-form';
import { fieldError } from '@/shared/lib';
import {
  Button,
  Collapsible,
  SegmentedControl,
  Text,
  TextField,
} from '@/shared/ui';

const LIMITS = { min: MIN_AMOUNT, max: MAX_AMOUNT };

function PortionForm({
  source,
  units,
  defaults,
  chips = [],
  caption,
  note,
  autoFocus = false,
  submitLabel,
  pending,
  requireChange = false,
  onSubmit,
  children,
}: {
  source: PortionSource;
  units: Units;
  defaults: PortionFormValues;
  chips?: readonly AmountChip[];
  caption?: string;
  note?: string | null;
  autoFocus?: boolean;
  submitLabel: string;
  pending: boolean;
  requireChange?: boolean;
  onSubmit: (result: PortionFormResult) => void;
  children?: ReactNode;
}) {
  const { t, i18n } = useTranslation();
  const [noteOpen, setNoteOpen] = useState(false);
  const unit = displayUnit(source.unit, units);
  const schema = useMemo(() => portionFormSchema(unit), [unit]);
  const form = useForm<PortionFormValues, unknown, PortionFormResult>({
    resolver: zodResolver(schema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: defaults,
  });
  const { errors, isDirty } = form.formState;
  const amountText = useWatch({ control: form.control, name: 'amount' });
  const amount = portionAmount(amountText, unit, LIMITS);
  const totals = amount === null ? null : totalsOf(source, amount);
  const macros = totals
    ? macrosLabel(
        { ...totals, amount: amount ?? 0, unit: source.unit },
        t,
        i18n.language,
      )
    : null;
  const error = (message: string | undefined) => fieldError(t, message);

  const selectAmount = (value: number) => {
    form.setValue(
      'amount',
      String(toPortion(value, source.unit, units).amount),
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  };

  const toggleNote = () => {
    setNoteOpen((open) => !open);
  };

  return (
    <form
      className="flex flex-col gap-5"
      noValidate
      onSubmit={(event) => {
        void form.handleSubmit(onSubmit)(event);
      }}
    >
      {caption ? (
        <Text size="sm" tone="muted">
          {caption}
        </Text>
      ) : null}

      {note ? (
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="link"
            size="none"
            className="self-start"
            aria-expanded={noteOpen}
            onClick={toggleNote}
          >
            {t(
              noteOpen ? 'nutrition.food.hideNote' : 'nutrition.food.showNote',
            )}
          </Button>
          <Collapsible open={noteOpen}>
            <Text className="whitespace-pre-wrap">{note}</Text>
          </Collapsible>
        </div>
      ) : null}

      <TextField
        label={t('nutrition.portion.eaten', {
          unit: t(`nutrition.units.${unit}`),
        })}
        inputMode="decimal"
        autoComplete="off"
        autoFocus={autoFocus}
        enterKeyHint="done"
        error={error(errors.amount?.message)}
        {...form.register('amount')}
        onFocus={(event) => {
          event.currentTarget.select();
        }}
      />

      {chips.length > 0 ? (
        <AmountChips
          chips={chips}
          unit={source.unit}
          units={units}
          selected={amount}
          onSelect={selectAmount}
        />
      ) : null}

      {totals ? (
        <div className="flex flex-col gap-1">
          <Text size="2xl" weight="semibold" numeric>
            {kcalLabel(t, totals.caloriesKcal, i18n.language)}
          </Text>
          {macros ? (
            <Text size="sm" tone="muted">
              {macros}
            </Text>
          ) : null}
        </div>
      ) : null}

      <Controller
        control={form.control}
        name="meal"
        render={({ field }) => (
          <SegmentedControl
            label={t('nutrition.form.meal')}
            options={MEALS.map((meal) => ({
              value: meal,
              label: mealLabel(t, meal),
            }))}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <Button
        type="submit"
        fullWidth
        loading={pending}
        disabled={requireChange && !isDirty}
      >
        {submitLabel}
      </Button>
      {children}
    </form>
  );
}

export { PortionForm };
