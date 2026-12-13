import { getRouteApi, Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useCatalogFood,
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
import { baseCaption } from '@/features/nutrition/model/food-labels';
import { saveErrorMessage } from '@/features/nutrition/model/save-error';
import { toast, useGoBack, uuidV7 } from '@/shared/lib';
import {
  Badge,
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

function CatalogFoodView({ food, units }: { food: Food; units: Units }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const save = useSaveFood();
  const [copyId] = useState(uuidV7);
  const [changing, setChanging] = useState(false);

  function submit(result: FoodFormResult): void {
    save.mutate(
      {
        id: copyId,
        input: { ...result.food, basedOnCatalogFoodId: food.id },
      },
      {
        onSuccess: () => {
          toast.success(t('nutrition.food.copied'));
          void navigate({
            to: '/nutrition/food',
            search: { id: copyId },
            replace: true,
          });
        },
        onError: (error) => {
          toast.error(saveErrorMessage(t, error));
        },
      },
    );
  }

  if (changing) {
    return (
      <FoodForm
        mode="edit"
        defaults={editFoodValues(food, 'breakfast', units)}
        units={units}
        requireChange
        submitLabel={t('nutrition.food.createCopy')}
        pending={save.isPending}
        onSubmit={submit}
      >
        <Text size="sm" tone="muted" className="text-center">
          {t('nutrition.food.copyHint')}
        </Text>
      </FoodForm>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Text as="h2" size="lg" weight="semibold" className="min-w-0 truncate">
          {food.name}
        </Text>
        <Badge>{t('nutrition.food.standard')}</Badge>
      </div>
      <Text tone="muted">{baseCaption(food, units, t, i18n.language)}</Text>
      <Text size="sm" tone="muted">
        {t('nutrition.food.standardHint')}
      </Text>
      <Button
        type="button"
        fullWidth
        onClick={() => {
          setChanging(true);
        }}
      >
        {t('nutrition.food.changeValues')}
      </Button>
    </div>
  );
}

function FoodPage() {
  const { t } = useTranslation();
  const search = route.useSearch();
  const user = useCurrentUser();
  const goBack = useGoBack();
  const catalog = search.source === 'catalog';
  const ownFood = useFood(catalog ? undefined : search.id);
  const catalogFood = useCatalogFood(catalog ? search.id : undefined);
  const food = catalog ? catalogFood : ownFood;
  const units = user.data?.units ?? 'kg';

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
      {food.data && catalog ? (
        <CatalogFoodView food={food.data} units={units} />
      ) : null}
      {food.data && !catalog ? (
        <FoodEditor food={food.data} units={units} onDone={goBack} />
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
