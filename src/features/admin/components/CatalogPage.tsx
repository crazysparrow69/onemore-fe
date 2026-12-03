import { getRouteApi, Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ExerciseThumb,
  useExerciseLabels,
  type ExerciseLabels,
} from '@/entities/exercise';
import type { CatalogItem } from '@/features/admin/api/admin.service';
import { useAdminCatalog } from '@/features/admin/api/use-admin';
import {
  CATALOG_STATUSES,
  MAX_SEARCH_LENGTH,
  SEARCH_DELAY_MS,
  type CatalogStatus,
} from '@/features/admin/model/admin.constants';
import { useDebouncedCallback } from '@/shared/lib';
import {
  Badge,
  Button,
  IconButton,
  PagedList,
  ScreenHeader,
  SearchField,
  SegmentedControl,
  Text,
} from '@/shared/ui';

const route = getRouteApi('/admin/exercises');

function CatalogRow({
  item,
  labels,
}: {
  item: CatalogItem;
  labels: ExerciseLabels;
}) {
  const { t } = useTranslation();

  return (
    <Button
      asChild
      variant="card"
      size="auto"
      fullWidth
      className="min-w-0 gap-3"
    >
      <Link to="/admin/exercises/$exerciseId" params={{ exerciseId: item.id }}>
        <ExerciseThumb image={item.image} seed={item.id} />
        <span className="flex min-w-0 flex-1 flex-col">
          <Text as="span" weight="medium" className="truncate">
            {item.name}
          </Text>
          <Text as="span" size="sm" tone="muted" className="truncate">
            {item.primaryMuscles.map((id) => labels.muscle(id)).join(', ')} ·{' '}
            {labels.equipment(item.equipment)}
          </Text>
          <Text as="span" size="sm" tone="muted">
            {t('admin.catalog.usersCount', { count: item.usersCount })}
          </Text>
        </span>
        {item.curated ? <Badge>{t('admin.catalog.curated')}</Badge> : null}
      </Link>
    </Button>
  );
}

function CatalogPage() {
  const { t } = useTranslation();
  const { q = '', status = 'active' } = route.useSearch();
  const navigate = route.useNavigate();
  const labels = useExerciseLabels();
  const [text, setText] = useState(q);
  const catalog = useAdminCatalog(q, status);

  const commit = useDebouncedCallback((value: string) => {
    void navigate({
      search: (previous) => ({ ...previous, q: value || undefined }),
      replace: true,
    });
  }, SEARCH_DELAY_MS);

  const change = (value: string) => {
    setText(value);
    commit.run(value.trim());
  };

  const changeStatus = (value: CatalogStatus) => {
    void navigate({
      search: (previous) => ({
        ...previous,
        status: value === 'active' ? undefined : value,
      }),
      replace: true,
    });
  };

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader
        title={t('admin.catalog.title')}
        actions={
          <IconButton asChild aria-label={t('admin.catalog.add')}>
            <Link to="/admin/exercises/new">
              <Plus aria-hidden />
            </Link>
          </IconButton>
        }
      />
      <SearchField
        value={text}
        onValueChange={change}
        maxLength={MAX_SEARCH_LENGTH}
        clearLabel={t('people.clear')}
        aria-label={t('admin.catalog.search')}
        placeholder={t('admin.catalog.search')}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <SegmentedControl
        label={t('admin.catalog.status')}
        hideLabel
        value={status}
        onChange={changeStatus}
        options={CATALOG_STATUSES.map((value) => ({
          value,
          label: t(`admin.catalog.statuses.${value}`),
        }))}
      />
      <PagedList
        query={catalog}
        skeletonClassName="h-20"
        renderItem={(item) => <CatalogRow item={item} labels={labels} />}
        empty={<Text tone="muted">{t('admin.catalog.empty')}</Text>}
      />
    </main>
  );
}

export { CatalogPage };
