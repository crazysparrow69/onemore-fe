import { Link } from '@tanstack/react-router';
import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useUpdateCurrentUser } from '@/features/account/api/use-update-current-user';
import {
  type CurrentUser,
  type ProfileVisibility,
  type UserPatch,
  WORKOUTS_VISIBILITIES,
} from '@/entities/user';
import { toast } from '@/shared/lib';
import { Button, SegmentedControl, SelectField, Text } from '@/shared/ui';

function PrivacySettings({ user }: { user: CurrentUser }) {
  const { t } = useTranslation();
  const update = useUpdateCurrentUser();

  const save = (patch: UserPatch) => {
    update.mutate(patch, {
      onSuccess: () => {
        toast.success(t('settings.saved'));
      },
      onError: () => {
        toast.error(t('errors.generic.description'));
      },
    });
  };

  const changeProfile = (profileVisibility: ProfileVisibility) => {
    if (profileVisibility !== user.profileVisibility) {
      save({ profileVisibility });
    }
  };

  const changeWorkouts = (event: ChangeEvent<HTMLSelectElement>) => {
    const workoutsVisibility = WORKOUTS_VISIBILITIES.find(
      (value) => value === event.target.value,
    );
    if (workoutsVisibility) {
      save({ workoutsVisibility });
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <Text as="h2" size="lg" weight="semibold">
        {t('settings.privacy.title')}
      </Text>
      <SegmentedControl
        label={t('settings.privacy.profile')}
        value={user.profileVisibility}
        onChange={changeProfile}
        options={[
          { value: 'public', label: t('settings.privacy.public') },
          { value: 'private', label: t('settings.privacy.private') },
        ]}
      />
      <Text size="xs" tone="muted">
        {t(`settings.privacy.${user.profileVisibility}Hint`)}
      </Text>
      <SelectField
        label={t('settings.privacy.workouts')}
        value={user.workoutsVisibility}
        disabled={update.isPending}
        onChange={changeWorkouts}
      >
        {WORKOUTS_VISIBILITIES.map((value) => (
          <option key={value} value={value}>
            {t(`settings.privacy.workoutsOptions.${value}`)}
          </option>
        ))}
      </SelectField>
      <Button asChild variant="secondary">
        <Link to="/people/requests">{t('people.requests')}</Link>
      </Button>
      <Button asChild variant="secondary">
        <Link to="/people/blocked">{t('people.blocked')}</Link>
      </Button>
    </section>
  );
}

export { PrivacySettings };
