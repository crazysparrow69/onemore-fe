import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  foodSource,
  isCatalogFood,
  portionOfFood,
  totalsOf,
  type Food,
} from '@/entities/nutrition';
import type { Units } from '@/entities/user';
import { foodDetails, kcalLabel } from '@/features/nutrition/model/food-labels';
import { Badge, Button, IconButton, Text } from '@/shared/ui';

function FoodRow({
  food,
  units,
  onPick,
  onQuickAdd,
}: {
  food: Food;
  units: Units;
  onPick: (food: Food) => void;
  onQuickAdd: (food: Food) => void;
}) {
  const { t, i18n } = useTranslation();
  const amount = portionOfFood(food);
  const totals = totalsOf(foodSource(food), amount);
  const details = [
    kcalLabel(t, totals.caloriesKcal, i18n.language),
    foodDetails(
      { ...totals, amount, unit: food.unit },
      units,
      t,
      i18n.language,
    ),
  ]
    .filter((part) => part.length > 0)
    .join(' · ');

  return (
    <li className="flex items-center gap-2">
      <Button
        type="button"
        variant="row"
        size="row"
        className="mr-0 w-auto min-w-0 flex-1 flex-col items-start gap-0"
        onClick={() => {
          onPick(food);
        }}
      >
        <span className="flex max-w-full items-center gap-2">
          <Text as="span" className="truncate">
            {food.name}
          </Text>
          {isCatalogFood(food) ? (
            <Badge className="px-2 py-0.5 text-xs">
              {t('nutrition.food.standard')}
            </Badge>
          ) : null}
        </span>
        <Text as="span" size="sm" tone="muted" className="max-w-full truncate">
          {details}
        </Text>
      </Button>
      <IconButton
        aria-label={t('nutrition.add.quickAdd', { name: food.name })}
        onClick={() => {
          onQuickAdd(food);
        }}
      >
        <Plus aria-hidden />
      </IconButton>
    </li>
  );
}

export { FoodRow };
