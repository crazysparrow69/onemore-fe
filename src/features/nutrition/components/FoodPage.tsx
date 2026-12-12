import { getRouteApi, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useDeleteFood,
  useFood,
  useSaveFood,
  type Food,
} from '@/entities/nutrition';
import { useCurrentUser, type Units } from '@/entities/user';
import { FoodForm } from '@/features/nutrition/components/FoodForm';
import { NutritionScreen } from '@/features/nutrition/components/NutritionScreen';
import {
  editFoodValues,
  type FoodFormResult,
} from '@/features/nutrition/model/food-form';
import { saveErrorMessage } from '@/features/nutrition/model/save-error';
import { toast, useGoBack } from '@/shared/lib';
import {
  Button,
  ConfirmSheet,
  ErrorState,
  NotFoundState,
  Skeleton,
  Text,
} from '@/shared/ui';

const route = getRouteApi('/nutrition/food');

function FoodEditor({
  food,
  units,
  onDone,
}: {
  food: Food;
  units: Units;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveFood();
  const remove = useDeleteFood();
  const [deleting, setDeleting] = useState(false);

  function submit(result: FoodFormResult): void {
    save.mutate(
      { id: food.id, input: result.food },
      {
        onSuccess: onDone,
        onError: (error) => {
          toast.error(saveErrorMessage(t, error));
        },
      },
    );
  }

  function confirmDelete(): void {
    remove.mutate(food.id, {
      onSuccess: onDone,
      onError: () => {
        setDeleting(false);
        toast.error(t('errors.generic.description'));
      },
    });
  }

  return (
    <>
      <FoodForm
        mode="edit"
        defaults={editFoodValues(food, 'breakfast', units)}
        units={units}
        requireChange
        submitLabel={t('nutrition.form.save')}
        pending={save.isPending}
        onSubmit={submit}
      >
        <Text size="sm" tone="muted" className="text-center">
          {t('nutrition.food.editHint')}
        </Text>
        <Button
          type="button"
          variant="destructive"
          fullWidth
          onClick={() => {
            setDeleting(true);
          }}
        >
          {t('nutrition.food.delete')}
        </Button>
      </FoodForm>
      <ConfirmSheet
        open={deleting}
        onOpenChange={setDeleting}
        title={t('nutrition.food.deleteTitle', { name: food.name })}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('nutrition.form.deleteConfirm')}
        pending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}

function FoodPage() {
  const { t } = useTranslation();
  const search = route.useSearch();
  const user = useCurrentUser();
  const goBack = useGoBack();
  const food = useFood(search.id);

  return (
    <NutritionScreen title={t('nutrition.food.editTitle')} onBack={goBack}>
      {food.isPending ? (
        <Skeleton className="h-96 w-full rounded-xl" aria-hidden />
      ) : null}
      {food.isError ? (
        <ErrorState
          onRetry={() => {
            void food.refetch();
          }}
        />
      ) : null}
      {food.data ? (
        <FoodEditor
          food={food.data}
          units={user.data?.units ?? 'kg'}
          onDone={goBack}
        />
      ) : null}
      {search.id === undefined ? (
        <NotFoundState message={t('nutrition.food.notFound')}>
          <Link to="/nutrition">{t('nutrition.edit.toDiary')}</Link>
        </NotFoundState>
      ) : null}
    </NutritionScreen>
  );
}

export { FoodPage };
