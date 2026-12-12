import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  caloriesFromMacros,
  MAX_NOTE_LENGTH,
  MEALS,
  portionUnits,
  type PortionUnit,
} from '@/entities/nutrition';
import { parseDecimal } from '@/entities/training';
import type { Units } from '@/entities/user';
import { mealLabel } from '@/features/nutrition/model/food-labels';
import {
  followedByUnit,
  foodFormSchema,
  type FoodFormResult,
  type FoodFormValues,
} from '@/features/nutrition/model/food-form';
import { fieldError } from '@/shared/lib';
import {
  Button,
  SegmentedControl,
  SelectField,
  Text,
  Textarea,
  TextField,
} from '@/shared/ui';

function FoodForm({
  mode,
  defaults,
  units,
  submitLabel,
  pending,
  requireChange = false,
  focus,
  onSubmit,
  children,
}: {
  mode: 'create' | 'edit';
  defaults: FoodFormValues;
  units: Units;
  submitLabel: string;
  pending: boolean;
  requireChange?: boolean;
  focus?: 'name' | 'calories';
  onSubmit: (result: FoodFormResult) => void;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const creating = mode === 'create';
  const form = useForm<FoodFormValues, unknown, FoodFormResult>({
    resolver: zodResolver(foodFormSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: defaults,
  });
  const { errors, isDirty, dirtyFields } = form.formState;
  const [unit, per, calories, protein, fat, carbs] = useWatch({
    control: form.control,
    name: ['unit', 'per', 'calories', 'protein', 'fat', 'carbs'],
  });
  const fromMacros =
    calories.trim() === ''
      ? caloriesFromMacros({
          proteinG: parseDecimal(protein),
          fatG: parseDecimal(fat),
          carbsG: parseDecimal(carbs),
        })
      : null;
  const error = (message: string | undefined) => fieldError(t, message);

  const followAmount = (value: string) => {
    if (creating && !dirtyFields.amount) {
      form.setValue('amount', value);
    }
  };

  const fillCaloriesFromMacros = () => {
    form.setValue('calories', String(fromMacros), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const changeUnit = (next: PortionUnit) => {
    const nextPer = followedByUnit(per, unit, next);
    form.setValue('per', nextPer, { shouldDirty: true });
    followAmount(nextPer);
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

      <div className="grid grid-cols-2 gap-3">
        <TextField
          label={t('nutrition.food.per')}
          inputMode="decimal"
          autoComplete="off"
          error={error(errors.per?.message)}
          {...form.register('per', {
            onChange: (event: { target: { value: string } }) => {
              followAmount(event.target.value);
            },
          })}
        />
        <SelectField
          label={t('nutrition.form.unit')}
          {...form.register('unit', {
            onChange: (event: { target: { value: PortionUnit } }) => {
              changeUnit(event.target.value);
            },
          })}
        >
          {portionUnits(units).map((option) => (
            <option key={option} value={option}>
              {t(`nutrition.units.${option}`)}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="flex flex-col gap-2">
        <TextField
          label={t('nutrition.form.calories')}
          inputMode="decimal"
          autoComplete="off"
          autoFocus={focus === 'calories'}
          error={error(errors.calories?.message)}
          {...form.register('calories')}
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

      <div className="grid grid-cols-3 gap-3">
        {(['protein', 'fat', 'carbs'] as const).map((field) => (
          <TextField
            key={field}
            label={t(`nutrition.form.${field}`)}
            inputMode="decimal"
            autoComplete="off"
            placeholder={t('nutrition.notSet')}
            error={error(errors[field]?.message)}
            {...form.register(field)}
          />
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <Text as="label" htmlFor="food-note" size="sm" tone="muted">
          {t('nutrition.food.note')}
        </Text>
        <Textarea
          id="food-note"
          placeholder={t('nutrition.food.notePlaceholder')}
          maxLength={MAX_NOTE_LENGTH}
          aria-invalid={errors.note ? true : undefined}
          {...form.register('note')}
        />
        {errors.note ? (
          <Text size="sm" tone="danger">
            {error(errors.note.message)}
          </Text>
        ) : null}
      </div>

      {creating ? (
        <>
          <TextField
            label={t('nutrition.portion.eaten', {
              unit: t(`nutrition.units.${unit}`),
            })}
            inputMode="decimal"
            autoComplete="off"
            error={error(errors.amount?.message)}
            {...form.register('amount')}
          />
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
        </>
      ) : null}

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

export { FoodForm };
