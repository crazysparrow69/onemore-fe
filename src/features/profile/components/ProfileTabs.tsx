import { useNavigate, useSearch } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import { SegmentedControl } from '@/shared/ui';

function ProfileTabs({
  posts,
  workouts,
}: {
  posts: ReactNode;
  workouts: ReactNode;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const search = useSearch({ strict: false });
  const tab = search.tab === 'workouts' ? 'workouts' : 'posts';

  const select = (next: 'posts' | 'workouts') => {
    void navigate({
      to: '.',
      search: next === 'workouts' ? { tab: next } : {},
      replace: true,
      resetScroll: false,
    });
  };

  return (
    <section className="flex flex-col gap-3">
      <SegmentedControl
        hideLabel
        label={t('profile.tabs.label')}
        value={tab}
        onChange={select}
        options={[
          { value: 'posts', label: t('profile.tabs.posts') },
          { value: 'workouts', label: t('profile.tabs.workouts') },
        ]}
      />
      {tab === 'posts' ? posts : workouts}
    </section>
  );
}

export { ProfileTabs };
