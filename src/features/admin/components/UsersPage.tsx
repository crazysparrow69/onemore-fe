import { getRouteApi, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AdminUserRow } from '@/features/admin/api/admin.service';
import { useAdminUsers } from '@/features/admin/api/use-admin';
import { AdminUserAvatar } from '@/features/admin/components/AdminUserAvatar';
import {
  ADMIN_USER_FILTERS,
  MAX_SEARCH_LENGTH,
  SEARCH_DELAY_MS,
  type AdminUserFilter,
} from '@/features/admin/model/admin.constants';
import { useDebouncedCallback } from '@/shared/lib';
import {
  Badge,
  Button,
  PagedList,
  ScreenHeader,
  SearchField,
  SegmentedControl,
  Text,
} from '@/shared/ui';

const route = getRouteApi('/admin/users');

function UserRow({ user }: { user: AdminUserRow }) {
  const { t } = useTranslation();

  return (
    <Button
      asChild
      variant="card"
      size="auto"
      fullWidth
      className="min-w-0 gap-3"
    >
      <Link to="/admin/users/$userId" params={{ userId: user.id }}>
        <AdminUserAvatar user={user} />
        <span className="flex min-w-0 flex-1 flex-col">
          <Text as="span" weight="medium" className="truncate">
            {user.name ?? user.nickname ?? user.email}
          </Text>
          <Text as="span" size="sm" tone="muted" className="truncate">
            {user.nickname ? `@${user.nickname} · ` : ''}
            {user.email}
          </Text>
        </span>
        {user.role === 'admin' ? <Badge>{t('admin.users.admin')}</Badge> : null}
        {user.blockedAt ? (
          <Badge className="bg-destructive/15 text-destructive">
            {t('admin.users.blockedBadge')}
          </Badge>
        ) : null}
      </Link>
    </Button>
  );
}

function UsersPage() {
  const { t } = useTranslation();
  const { q = '', filter = 'all' } = route.useSearch();
  const navigate = route.useNavigate();
  const [text, setText] = useState(q);
  const users = useAdminUsers(q, filter);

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

  const changeFilter = (value: AdminUserFilter) => {
    void navigate({
      search: (previous) => ({
        ...previous,
        filter: value === 'all' ? undefined : value,
      }),
      replace: true,
    });
  };

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <ScreenHeader title={t('admin.users.title')} />
      <SearchField
        value={text}
        onValueChange={change}
        maxLength={MAX_SEARCH_LENGTH}
        clearLabel={t('people.clear')}
        aria-label={t('admin.users.search')}
        placeholder={t('admin.users.search')}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <SegmentedControl
        label={t('admin.users.filter')}
        hideLabel
        value={filter}
        onChange={changeFilter}
        options={ADMIN_USER_FILTERS.map((value) => ({
          value,
          label: t(`admin.users.filters.${value}`),
        }))}
      />
      <PagedList
        query={users}
        skeletonClassName="h-16"
        renderItem={(user) => <UserRow user={user} />}
        empty={<Text tone="muted">{t('admin.users.empty')}</Text>}
      />
    </main>
  );
}

export { UsersPage };
