import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFoods, type Food } from '@/entities/nutrition';
import type { Units } from '@/entities/user';
import { FoodRow } from '@/features/nutrition/components/FoodRow';
import { useStableOrder } from '@/features/nutrition/model/stable-order';
import { useDebouncedCallback } from '@/shared/lib';
import { Button, ErrorState, SearchField, Skeleton, Text } from '@/shared/ui';

const SEARCH_DELAY_MS = 200;
const SKELETON_ROWS = 3;

function sameName(a: string, b: string): boolean {
  return a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
}

function FoodSearch({
  text,
  onTextChange,
  units,
  onPick,
  onCreate,
  onQuickAdd,
}: {
  text: string;
  onTextChange: (text: string) => void;
  units: Units;
  onPick: (food: Food) => void;
  onCreate: (name: string) => void;
  onQuickAdd: (food: Food) => void;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState(text.trim());
  const applyQuery = useDebouncedCallback((value: string) => {
    setQuery(value.trim());
  }, SEARCH_DELAY_MS);
  const foods = useFoods(query);
  const items = useStableOrder(
    query,
    foods.data ?? [],
    foods.isSuccess && !foods.isPlaceholderData,
  );
  const name = text.trim();
  const canCreate =
    name === '' || !items.some((item) => sameName(item.name, name));

  const handleSearchChange = (value: string) => {
    onTextChange(value);
    applyQuery.run(value);
  };

  return (
    <div className="flex flex-col gap-3">
      <SearchField
        value={text}
        onValueChange={handleSearchChange}
        autoFocus
        enterKeyHint="done"
        placeholder={t('nutrition.add.search')}
        aria-label={t('nutrition.add.search')}
        clearLabel={t('nutrition.add.clear')}
        maxLength={100}
      />

      <div className="flex items-center gap-2">
        {canCreate ? (
          <Button
            type="button"
            variant="row"
            size="row"
            className="mr-0 w-auto min-w-0 flex-1 gap-3 text-primary"
            onClick={() => {
              onCreate(name);
            }}
          >
            <Plus className="size-5" aria-hidden />
            <span className="min-w-0 truncate">
              {name === ''
                ? t('nutrition.add.newFood')
                : t('nutrition.add.create', { name })}
            </span>
          </Button>
        ) : null}
        <Button asChild variant="secondary" size="sm" className="ml-auto">
          <Link to="/nutrition/foods">{t('nutrition.myFoods.open')}</Link>
        </Button>
      </div>

      {foods.isPending ? (
        <div className="flex flex-col gap-3 py-2" aria-hidden>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      ) : null}

      {foods.isError ? (
        <ErrorState
          onRetry={() => {
            void foods.refetch();
          }}
        />
      ) : null}

      {query === '' && items.length > 0 ? (
        <Text as="h2" size="sm" weight="medium" tone="muted">
          {t('nutrition.add.recent')}
        </Text>
      ) : null}

      {items.length > 0 ? (
        <ul className="flex flex-col">
          {items.map((food) => (
            <FoodRow
              key={food.id}
              food={food}
              units={units}
              onPick={onPick}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </ul>
      ) : null}

      {foods.isSuccess && items.length === 0 && name === '' ? (
        <Text size="sm" tone="muted">
          {t('nutrition.add.emptyHistory')}
        </Text>
      ) : null}

      {foods.isSuccess &&
      !foods.isPlaceholderData &&
      items.length === 0 &&
      name !== '' ? (
        <Text size="sm" tone="muted">
          {t('nutrition.add.noMatches')}
        </Text>
      ) : null}
    </div>
  );
}

export { FoodSearch };
