import { useTranslation } from 'react-i18next';
import { UserList, useUserSearch } from '@/entities/profile';
import { Text } from '@/shared/ui';

function SearchResults({ query }: { query: string }) {
  const { t } = useTranslation();
  const results = useUserSearch(query);

  return (
    <UserList
      query={results}
      empty={<Text tone="muted">{t('people.nothingFound')}</Text>}
    />
  );
}

export { SearchResults };
