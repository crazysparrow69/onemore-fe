import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { MEALS } from '@/entities/nutrition/model/diary';
import {
  caloriesFromMacros,
  scaleNutrients,
} from '@/entities/nutrition/model/nutrients';
import { portionUnits } from '@/entities/nutrition/model/portion';
import { parseDecimal } from '@/entities/training/model/format';
import type { Units } from '@/entities/user/api/current-user.service';
import {
  entryFormSchema,
  nutrientValues,
  type EntryFormResult,
  type EntryFormValues,
  type ScaleBase,
} from '@/features/nutrition/model/entry-form';
import { mealLabel } from '@/features/nutrition/model/food-labels';
import { fieldError } from '@/shared/lib/field-error';
import { Button } from '@/shared/ui/button';
import { SegmentedControl } from '@/shared/ui/segmented-control';
import { SelectField } from '@/shared/ui/select-field';
import { TextField } from '@/shared/ui/text-field';

const NUTRIENT_FIELDS = ['calories', 'protein', 'fat', 'carbs'] as const;

function FoodEntryForm({
  defaults,
  scaleBase,
  units,
  submitLabel,
  pending,
  focus,
  requireChange = false,
  onSubmit,
  children,
}: {
  defaults: EntryFormValues;
  scaleBase: ScaleBase | null;
  units: Units;
  submitLabel: string;
  pending: boolean;
  focus?: 'name' | 'calories';
  requireChange?: boolean;
  onSubmit: (result: EntryFormResult) => void;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const [base, setBase] = useState(scaleBase);
  const form = useForm<EntryFormValues, unknown, EntryFormResult>({
    resolver: zodResolver(entryFormSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: defaults,
  });
  const { errors, isDirty } = form.formState;
  const [calories, protein, fat, carbs] = useWatch({
    control: form.control,
    name: NUTRIENT_FIELDS,
  });
  const fromMacros =
    calories.trim() === ''
      ? caloriesFromMacros({
          proteinG: parseDecimal(protein),
          fatG: parseDecimal(fat),
          carbsG: parseDecimal(carbs),
        })
      : null;

  function rescale(text: string): void {
    const amount = parseDecimal(text);
    if (
      !base ||
      amount === null ||
      amount <= 0 ||
      form.getValues('unit') !== base.portion.unit
    ) {
      return;
    }
    const values = nutrientValues(
      scaleNutrients(base.nutrients, amount / base.portion.amount),
    );
    for (const field of NUTRIENT_FIELDS) {
      form.setValue(field, values[field], { shouldDirty: true });
    }
  }

  const keepValues = {
    onChange: () => {
      setBase(null);
    },
  };
  const error = (message: string | undefined) => fieldError(t, message);

  const fillCaloriesFromMacros = () => {
    form.setValue('calories', String(fromMacros), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <form
      className="flex flex-col gap-5"
      noValidate
      onSubmit={(event) => {
        void form.handleSubmit(onSubmit)(event);
      }}
    >
      <TextField
        label={t('nutrition.form.name')}
        autoComplete="off"
        autoFocus={focus === 'name'}
        maxLength={200}
        error={error(errors.name?.message)}
        {...form.register('name')}
      />
      <div className="flex flex-col gap-2">
        <TextField
          label={t('nutrition.form.calories')}
          inputMode="numeric"
          autoComplete="off"
          autoFocus={focus === 'calories'}
          error={error(errors.calories?.message)}
          {...form.register('calories', keepValues)}
        />
        {fromMacros === null ? null : (
          <Button
            type="button"
            variant="link"
            size="none"
            className="self-start"
            onClick={fillCaloriesFromMacros}
          >
            {t('nutrition.form.fillCalories', { value: fromMacros })}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-[1fr_8rem] gap-3">
        <TextField
          label={t('nutrition.form.amount')}
          inputMode="decimal"
          autoComplete="off"
          placeholder={t('nutrition.notSet')}
          error={error(errors.amount?.message)}
          {...form.register('amount', {
            onChange: (event: { target: { value: string } }) => {
              rescale(event.target.value);
            },
          })}
        />
        <SelectField
          label={t('nutrition.form.unit')}
          {...form.register('unit', keepValues)}
        >
          {portionUnits(units).map((unit) => (
            <option key={unit} value={unit}>
              {t(`nutrition.units.${unit}`)}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {(['protein', 'fat', 'carbs'] as const).map((field) => (
          <TextField
            key={field}
            label={t(`nutrition.form.${field}`)}
            inputMode="decimal"
            autoComplete="off"
            placeholder={t('nutrition.notSet')}
            error={error(errors[field]?.message)}
            {...form.register(field, keepValues)}
          />
        ))}
      </div>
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

export { FoodEntryForm };
