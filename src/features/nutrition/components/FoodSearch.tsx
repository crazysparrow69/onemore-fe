import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuggestions } from '@/entities/nutrition/api/use-diary';
import type { Suggestion } from '@/entities/nutrition/model/diary';
import type { Units } from '@/entities/user/api/current-user.service';
import { SuggestionRow } from '@/features/nutrition/components/SuggestionRow';
import { useDebouncedCallback } from '@/shared/lib/use-debounced-callback';
import { Button } from '@/shared/ui/button';
import { ErrorState } from '@/shared/ui/error-state';
import { SearchField } from '@/shared/ui/search-field';
import { Skeleton } from '@/shared/ui/skeleton';
import { Text } from '@/shared/ui/text';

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
  onPick: (suggestion: Suggestion) => void;
  onCreate: (name: string) => void;
  onQuickAdd: (suggestion: Suggestion) => void;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState(text.trim());
  const applyQuery = useDebouncedCallback((value: string) => {
    setQuery(value.trim());
  }, SEARCH_DELAY_MS);
  const suggestions = useSuggestions(query);
  const items = suggestions.data ?? [];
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

      {canCreate ? (
        <Button
          type="button"
          variant="row"
          size="row"
          className="gap-3 text-primary"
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

      {suggestions.isPending ? (
        <div className="flex flex-col gap-3 py-2" aria-hidden>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      ) : null}

      {suggestions.isError ? (
        <ErrorState
          onRetry={() => {
            void suggestions.refetch();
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
          {items.map((suggestion) => (
            <SuggestionRow
              key={suggestion.id}
              suggestion={suggestion}
              units={units}
              onPick={onPick}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </ul>
      ) : null}

      {suggestions.isSuccess && items.length === 0 && name === '' ? (
        <Text size="sm" tone="muted">
          {t('nutrition.add.emptyHistory')}
        </Text>
      ) : null}

      {suggestions.isSuccess &&
      !suggestions.isPlaceholderData &&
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
