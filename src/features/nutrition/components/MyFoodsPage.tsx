import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMyFoods, type Food } from '@/entities/nutrition';
import { useCurrentUser } from '@/entities/user';
import { NutritionScreen } from '@/features/nutrition/components/NutritionScreen';
import { baseCaption } from '@/features/nutrition/model/food-labels';
import { useDebouncedCallback, useGoBack } from '@/shared/lib';
import { Button, PagedList, SearchField, Text } from '@/shared/ui';

const SEARCH_DELAY_MS = 200;

function MyFoodRow({ food }: { food: Food }) {
  const { t, i18n } = useTranslation();
  const user = useCurrentUser();

  return (
    <Button
      asChild
      variant="card"
      size="auto"
      fullWidth
      className="min-w-0 flex-col items-start gap-0"
    >
      <Link to="/nutrition/food" search={{ id: food.id }}>
        <Text as="span" weight="medium" className="max-w-full truncate">
          {food.name}
        </Text>
        <Text as="span" size="sm" tone="muted" className="max-w-full truncate">
          {baseCaption(food, user.data?.units ?? 'kg', t, i18n.language)}
        </Text>
      </Link>
    </Button>
  );
}

function MyFoodsPage() {
  const { t } = useTranslation();
  const goBack = useGoBack();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const applyQuery = useDebouncedCallback((value: string) => {
    setQuery(value.trim());
  }, SEARCH_DELAY_MS);
  const foods = useMyFoods(query);

  const handleSearchChange = (value: string) => {
    setText(value);
    applyQuery.run(value);
  };

  return (
    <NutritionScreen title={t('nutrition.myFoods.title')} onBack={goBack}>
      <SearchField
        value={text}
        onValueChange={handleSearchChange}
        enterKeyHint="done"
        placeholder={t('nutrition.add.search')}
        aria-label={t('nutrition.add.search')}
        clearLabel={t('nutrition.add.clear')}
        maxLength={100}
      />
      <PagedList
        query={foods}
        skeletonClassName="h-16"
        renderItem={(food) => <MyFoodRow food={food} />}
        empty={
          <Text size="sm" tone="muted">
            {query === ''
              ? t('nutrition.myFoods.empty')
              : t('nutrition.add.noMatches')}
          </Text>
        }
      />
    </NutritionScreen>
  );
}

export { MyFoodsPage };
