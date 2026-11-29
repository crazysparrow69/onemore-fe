import { getRouteApi, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useDay,
  useDeleteEntry,
  useSaveEntry,
} from '@/entities/nutrition/api/use-diary';
import type { FoodEntry } from '@/entities/nutrition/model/diary';
import type { Units } from '@/entities/user/api/current-user.service';
import { useCurrentUser } from '@/entities/user/api/use-auth';
import { useToday } from '@/entities/user/api/use-today';
import { FoodEntryForm } from '@/features/nutrition/components/FoodEntryForm';
import { NutritionScreen } from '@/features/nutrition/components/NutritionScreen';
import {
  foodValues,
  scaleBaseOf,
  type EntryFormResult,
} from '@/features/nutrition/model/entry-form';
import { saveErrorMessage } from '@/features/nutrition/model/save-error';
import { diarySearch } from '@/features/nutrition/model/search';
import { useDiaryReturn } from '@/features/nutrition/model/use-diary-return';
import { toast } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/button';
import { ConfirmSheet } from '@/shared/ui/confirm-sheet';
import { ErrorState, NotFoundState } from '@/shared/ui/error-state';
import { Skeleton } from '@/shared/ui/skeleton';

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

  function submit(result: EntryFormResult): void {
    save.mutate(
      {
        id: entry.id,
        input: { ...result, localDate: entry.localDate, source: entry.source },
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
      <FoodEntryForm
        defaults={foodValues(entry, entry.meal, units)}
        scaleBase={scaleBaseOf(entry, units)}
        units={units}
        requireChange
        submitLabel={t('nutrition.form.save')}
        pending={save.isPending}
        onSubmit={submit}
      >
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
      </FoodEntryForm>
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
