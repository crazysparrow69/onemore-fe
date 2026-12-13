import { getRouteApi, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  foodRef,
  foodSource,
  isCatalogFood,
  mealAt,
  portionOfFood,
  useDeleteEntry,
  useSaveEntry,
  useSaveFood,
  type Food,
} from '@/entities/nutrition';
import { useCurrentUser, useToday } from '@/entities/user';
import { FoodForm } from '@/features/nutrition/components/FoodForm';
import { FoodSearch } from '@/features/nutrition/components/FoodSearch';
import { NutritionScreen } from '@/features/nutrition/components/NutritionScreen';
import { PortionForm } from '@/features/nutrition/components/PortionForm';
import {
  newFoodValues,
  type FoodFormResult,
} from '@/features/nutrition/model/food-form';
import { baseCaption, mealLabel } from '@/features/nutrition/model/food-labels';
import {
  amountChips,
  portionValues,
  type PortionFormResult,
} from '@/features/nutrition/model/portion-form';
import { saveErrorMessage } from '@/features/nutrition/model/save-error';
import { useDiaryReturn } from '@/features/nutrition/model/use-diary-return';
import { localHour, toast, uuidV7 } from '@/shared/lib';
import { Button } from '@/shared/ui';

const route = getRouteApi('/nutrition/add');

type Picked = { kind: 'food'; food: Food } | { kind: 'new'; name: string };

function AddFoodPage() {
  const { t, i18n } = useTranslation();
  const search = route.useSearch();
  const today = useToday();
  const user = useCurrentUser();
  const units = user.data?.units ?? 'kg';
  const date = search.date ?? today();
  const meal =
    search.meal ?? mealAt(localHour(new Date(), user.data?.timeZone ?? 'UTC'));
  const backToDiary = useDiaryReturn(date);
  const saveEntry = useSaveEntry();
  const saveFood = useSaveFood();
  const remove = useDeleteEntry();
  const [entryId] = useState(uuidV7);
  const [newFoodId] = useState(uuidV7);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<Picked | null>(null);

  function submitPortion(food: Food, result: PortionFormResult): void {
    saveEntry.mutate(
      {
        id: entryId,
        input: {
          localDate: date,
          meal: result.meal,
          ...foodRef(food),
          amount: result.amount,
        },
        source: foodSource(food),
      },
      {
        onSuccess: backToDiary,
        onError: (error) => {
          toast.error(saveErrorMessage(t, error));
        },
      },
    );
  }

  async function submitNew(result: FoodFormResult): Promise<void> {
    try {
      const food = await saveFood.mutateAsync({
        id: newFoodId,
        input: result.food,
      });
      await saveEntry.mutateAsync({
        id: entryId,
        input: {
          localDate: date,
          meal: result.meal,
          ...foodRef(food),
          amount: result.amount,
        },
        source: foodSource(food),
      });
      backToDiary();
    } catch (error) {
      toast.error(saveErrorMessage(t, error));
    }
  }

  function quickAdd(food: Food): void {
    const id = uuidV7();
    saveEntry
      .mutateAsync({
        id,
        input: {
          localDate: date,
          meal,
          ...foodRef(food),
          amount: portionOfFood(food),
        },
        source: foodSource(food),
      })
      .then(
        () => {
          toast.undo(t('nutrition.add.added', { name: food.name }), {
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

  const handleBack = () => {
    if (picked) {
      setPicked(null);
    } else {
      backToDiary();
    }
  };

  return (
    <NutritionScreen
      title={
        picked?.kind === 'food'
          ? picked.food.name
          : t('nutrition.add.title', { meal: mealLabel(t, meal) })
      }
      onBack={handleBack}
    >
      {picked === null ? (
        <FoodSearch
          text={text}
          onTextChange={setText}
          units={units}
          onPick={(food) => {
            setPicked({ kind: 'food', food });
          }}
          onCreate={(name) => {
            setPicked({ kind: 'new', name });
          }}
          onQuickAdd={quickAdd}
        />
      ) : null}

      {picked?.kind === 'new' ? (
        <FoodForm
          mode="create"
          defaults={newFoodValues(picked.name, meal, units)}
          units={units}
          focus={picked.name === '' ? 'name' : 'calories'}
          submitLabel={t('nutrition.form.add')}
          pending={saveFood.isPending || saveEntry.isPending}
          onSubmit={(result) => {
            void submitNew(result);
          }}
        />
      ) : null}

      {picked?.kind === 'food' ? (
        <PortionForm
          source={foodSource(picked.food)}
          units={units}
          defaults={portionValues(
            portionOfFood(picked.food),
            picked.food.unit,
            meal,
            units,
          )}
          chips={amountChips(
            picked.food.usualAmount,
            picked.food.recentAmounts,
          )}
          caption={baseCaption(picked.food, units, t, i18n.language)}
          note={picked.food.note}
          autoFocus
          submitLabel={t('nutrition.form.add')}
          pending={saveEntry.isPending}
          onSubmit={(result) => {
            submitPortion(picked.food, result);
          }}
        >
          <Button asChild variant="ghost" fullWidth>
            <Link
              to="/nutrition/food"
              search={{
                id: picked.food.id,
                source: isCatalogFood(picked.food) ? 'catalog' : undefined,
              }}
            >
              {isCatalogFood(picked.food)
                ? t('nutrition.food.changeValues')
                : t('nutrition.food.edit')}
            </Link>
          </Button>
        </PortionForm>
      ) : null}
    </NutritionScreen>
  );
}

export { AddFoodPage };
