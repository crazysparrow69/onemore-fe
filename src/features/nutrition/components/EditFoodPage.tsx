import { getRouteApi, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  entrySource,
  useDay,
  useDeleteEntry,
  useSaveEntry,
  type FoodEntry,
} from '@/entities/nutrition';
import { type Units, useCurrentUser, useToday } from '@/entities/user';
import { NutritionScreen } from '@/features/nutrition/components/NutritionScreen';
import { PortionForm } from '@/features/nutrition/components/PortionForm';
import {
  portionValues,
  type PortionFormResult,
} from '@/features/nutrition/model/portion-form';
import { saveErrorMessage } from '@/features/nutrition/model/save-error';
import { diarySearch } from '@/features/nutrition/model/search';
import { useDiaryReturn } from '@/features/nutrition/model/use-diary-return';
import { toast } from '@/shared/lib';
import {
  Button,
  ConfirmSheet,
  ErrorState,
  NotFoundState,
  Skeleton,
} from '@/shared/ui';

const route = getRouteApi('/nutrition/edit');

function EntryEditor({
  entry,
  units,
  onDone,
}: {
  entry: FoodEntry;
  units: Units;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveEntry();
  const remove = useDeleteEntry();
  const [deleting, setDeleting] = useState(false);

  function submit(result: PortionFormResult): void {
    save.mutate(
      {
        id: entry.id,
        input: {
          localDate: entry.localDate,
          meal: result.meal,
          foodId: entry.foodId,
          catalogFoodId: entry.catalogFoodId,
          amount: result.amount,
        },
        source: entrySource(entry),
      },
      {
        onSuccess: onDone,
        onError: (error) => {
          toast.error(saveErrorMessage(t, error));
        },
      },
    );
  }

  function confirmDelete(): void {
    onDone();
    remove.mutateAsync({ id: entry.id, date: entry.localDate }).catch(() => {
      toast.error(t('errors.generic.description'));
    });
  }

  return (
    <>
      <PortionForm
        source={entrySource(entry)}
        units={units}
        defaults={portionValues(entry.amount, entry.unit, entry.meal, units)}
        requireChange
        submitLabel={t('nutrition.form.save')}
        pending={save.isPending}
        onSubmit={submit}
      >
        {entry.foodId ? (
          <Button asChild variant="ghost" fullWidth>
            <Link to="/nutrition/food" search={{ id: entry.foodId }}>
              {t('nutrition.food.edit')}
            </Link>
          </Button>
        ) : null}
        {entry.catalogFoodId ? (
          <Button asChild variant="ghost" fullWidth>
            <Link
              to="/nutrition/food"
              search={{ id: entry.catalogFoodId, source: 'catalog' }}
            >
              {t('nutrition.food.view')}
            </Link>
          </Button>
        ) : null}
        <Button
          type="button"
          variant="destructive"
          fullWidth
          onClick={() => {
            setDeleting(true);
          }}
        >
          {t('nutrition.form.delete')}
        </Button>
      </PortionForm>
      <ConfirmSheet
        open={deleting}
        onOpenChange={setDeleting}
        title={t('nutrition.form.deleteTitle')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('nutrition.form.deleteConfirm')}
        onConfirm={confirmDelete}
      />
    </>
  );
}

function EditFoodPage() {
  const { t } = useTranslation();
  const search = route.useSearch();
  const today = useToday();
  const user = useCurrentUser();
  const date = search.date ?? today();
  const day = useDay(date);
  const backToDiary = useDiaryReturn(date);
  const entry = day.data?.entries.find((item) => item.id === search.id);

  return (
    <NutritionScreen title={t('nutrition.edit.title')} onBack={backToDiary}>
      {day.isPending ? (
        <Skeleton className="h-96 w-full rounded-xl" aria-hidden />
      ) : null}
      {day.isError ? (
        <ErrorState
          onRetry={() => {
            void day.refetch();
          }}
        />
      ) : null}
      {day.isSuccess && !entry ? (
        <NotFoundState message={t('nutrition.edit.notFound')}>
          <Link to="/nutrition" search={diarySearch(date, today())}>
            {t('nutrition.edit.toDiary')}
          </Link>
        </NotFoundState>
      ) : null}
      {entry ? (
        <EntryEditor
          entry={entry}
          units={user.data?.units ?? 'kg'}
          onDone={backToDiary}
        />
      ) : null}
    </NutritionScreen>
  );
}

export { EditFoodPage };
