import { getRouteApi } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useDeleteEntry,
  useDeleteSuggestion,
  useSaveEntry,
} from '@/entities/nutrition/api/use-diary';
import type { Suggestion } from '@/entities/nutrition/model/diary';
import { mealAt } from '@/entities/nutrition/model/meal';
import { useCurrentUser } from '@/entities/user/api/use-auth';
import { useToday } from '@/entities/user/api/use-today';
import { FoodEntryForm } from '@/features/nutrition/components/FoodEntryForm';
import { FoodSearch } from '@/features/nutrition/components/FoodSearch';
import { NutritionScreen } from '@/features/nutrition/components/NutritionScreen';
import {
  foodInput,
  foodValues,
  newEntryValues,
  scaleBaseOf,
  type EntryFormResult,
} from '@/features/nutrition/model/entry-form';
import { mealLabel } from '@/features/nutrition/model/food-labels';
import { saveErrorMessage } from '@/features/nutrition/model/save-error';
import { useDiaryReturn } from '@/features/nutrition/model/use-diary-return';
import { localHour } from '@/shared/lib/local-date';
import { toast } from '@/shared/lib/toast';
import { uuidV7 } from '@/shared/lib/uuid';
import { Button } from '@/shared/ui/button';
import { ConfirmSheet } from '@/shared/ui/confirm-sheet';

const route = getRouteApi('/nutrition/add');

type Picked =
  | { kind: 'suggestion'; suggestion: Suggestion }
  | { kind: 'new'; name: string };

function AddFoodPage() {
  const { t } = useTranslation();
  const search = route.useSearch();
  const today = useToday();
  const user = useCurrentUser();
  const units = user.data?.units ?? 'kg';
  const date = search.date ?? today();
  const meal =
    search.meal ?? mealAt(localHour(new Date(), user.data?.timeZone ?? 'UTC'));
  const backToDiary = useDiaryReturn(date);
  const save = useSaveEntry();
  const remove = useDeleteEntry();
  const forget = useDeleteSuggestion();
  const [entryId] = useState(uuidV7);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<Picked | null>(null);
  const [forgetting, setForgetting] = useState(false);

  function submit(result: EntryFormResult): void {
    save.mutate(
      {
        id: entryId,
        input: {
          ...result,
          localDate: date,
          source: picked?.kind === 'suggestion' ? 'suggestion' : 'manual',
        },
      },
      {
        onSuccess: backToDiary,
        onError: (error) => {
          toast.error(saveErrorMessage(t, error));
        },
      },
    );
  }

  function quickAdd(suggestion: Suggestion): void {
    const id = uuidV7();
    save
      .mutateAsync({
        id,
        input: foodInput(suggestion, date, meal, 'suggestion'),
      })
      .then(
        () => {
          toast.undo(t('nutrition.add.added', { name: suggestion.name }), {
            label: t('nutrition.add.undo'),
            onClick: () => {
              remove.mutate({ id, date });
            },
          });
        },
        (error: unknown) => {
          toast.error(saveErrorMessage(t, error));
        },
      );
  }

  function forgetPicked(suggestion: Suggestion): void {
    forget.mutate(suggestion.id, {
      onSuccess: () => {
        setForgetting(false);
        setPicked(null);
      },
      onError: () => {
        toast.error(t('errors.generic.description'));
      },
    });
  }

  const handleBack = () => {
    if (picked) {
      setPicked(null);
    } else {
      backToDiary();
    }
  };

  return (
    <NutritionScreen
      title={t('nutrition.add.title', { meal: mealLabel(t, meal) })}
      onBack={handleBack}
    >
      {picked === null ? (
        <FoodSearch
          text={text}
          onTextChange={setText}
          units={units}
          onPick={(suggestion) => {
            setPicked({ kind: 'suggestion', suggestion });
          }}
          onCreate={(name) => {
            setPicked({ kind: 'new', name });
          }}
          onQuickAdd={quickAdd}
        />
      ) : null}

      {picked?.kind === 'new' ? (
        <FoodEntryForm
          defaults={newEntryValues(picked.name, meal, units)}
          scaleBase={null}
          units={units}
          focus={picked.name === '' ? 'name' : 'calories'}
          submitLabel={t('nutrition.form.add')}
          pending={save.isPending}
          onSubmit={submit}
        />
      ) : null}

      {picked?.kind === 'suggestion' ? (
        <FoodEntryForm
          defaults={foodValues(picked.suggestion, meal, units)}
          scaleBase={scaleBaseOf(picked.suggestion, units)}
          units={units}
          submitLabel={t('nutrition.form.add')}
          pending={save.isPending}
          onSubmit={submit}
        >
          <Button
            type="button"
            variant="ghost"
            fullWidth
            onClick={() => {
              setForgetting(true);
            }}
          >
            {t('nutrition.form.forget')}
          </Button>
        </FoodEntryForm>
      ) : null}

      {picked?.kind === 'suggestion' ? (
        <ConfirmSheet
          open={forgetting}
          onOpenChange={setForgetting}
          title={t('nutrition.form.forgetTitle', {
            name: picked.suggestion.name,
          })}
          cancelLabel={t('common.cancel')}
          confirmLabel={t('nutrition.form.forgetConfirm')}
          pending={forget.isPending}
          onConfirm={() => {
            forgetPicked(picked.suggestion);
          }}
        />
      ) : null}
    </NutritionScreen>
  );
}

export { AddFoodPage };
