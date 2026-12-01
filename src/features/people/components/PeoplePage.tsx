import { getRouteApi } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SearchResults } from '@/features/people/components/SearchResults';
import { NicknameRequired } from '@/entities/profile';
import { useCurrentUser } from '@/entities/user';
import { useDebouncedCallback } from '@/shared/lib';
import { ScreenHeader, SearchField, Text } from '@/shared/ui';

const SEARCH_DELAY_MS = 300;
const MAX_QUERY_LENGTH = 40;

const route = getRouteApi('/people');

function PeoplePage() {
  const { t } = useTranslation();
  const { q = '' } = route.useSearch();
  const navigate = route.useNavigate();
  const user = useCurrentUser();
  const [text, setText] = useState(q);
  const commit = useDebouncedCallback((value: string) => {
    void navigate({ search: value ? { q: value } : {}, replace: true });
  }, SEARCH_DELAY_MS);

  const change = (value: string) => {
    setText(value);
    commit.run(value.trim());
  };

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t('people.title')} />
      {user.data && !user.data.nickname ? <NicknameRequired /> : null}
      <SearchField
        value={text}
        onValueChange={change}
        maxLength={MAX_QUERY_LENGTH}
        clearLabel={t('people.clear')}
        aria-label={t('people.search')}
        placeholder={t('people.search')}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {q ? (
        <SearchResults query={q} />
      ) : (
        <Text tone="muted">{t('people.hint')}</Text>
      )}
    </main>
  );
}

export { PeoplePage };
