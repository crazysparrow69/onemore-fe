import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CurrentUser } from '@/entities/user/api/current-user.service';
import { useSignOut } from '@/entities/user/api/use-auth';
import { useUpdateCurrentUser } from '@/features/account/api/use-update-current-user';
import { timeZoneOptions } from '@/features/account/model/time-zones';
import { OnboardingProgress } from '@/features/onboarding/components/OnboardingProgress';
import {
  onboardingProfileSchema,
  profilePatch,
  profileValues,
  type OnboardingProfileValues,
} from '@/features/onboarding/model/profile-form';
import { applyLanguage } from '@/shared/i18n/apply-language';
import {
  LANGUAGE_NAMES,
  LANGUAGES,
  type Language,
} from '@/shared/i18n/language';
import { fieldError } from '@/shared/lib/field-error';
import { toast } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/button';
import { SegmentedControl } from '@/shared/ui/segmented-control';
import { SelectField } from '@/shared/ui/select-field';
import { TextField } from '@/shared/ui/text-field';

function OnboardingProfileStep({
  user,
  onNext,
}: {
  user: CurrentUser;
  onNext: () => void;
}) {
  const { t } = useTranslation();
  const updateCurrentUser = useUpdateCurrentUser();
  const signOut = useSignOut();
  const form = useForm<OnboardingProfileValues>({
    resolver: zodResolver(onboardingProfileSchema),
    mode: 'onSubmit',
    defaultValues: profileValues(user),
  });
  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zones = timeZoneOptions(browserZone, user.timeZone);

  function save(values: OnboardingProfileValues): void {
    const patch = profilePatch(user, values);
    if (Object.keys(patch).length === 0) {
      onNext();
      return;
    }
    updateCurrentUser.mutate(patch, {
      onSuccess: onNext,
      onError: () => {
        toast.error(t('errors.generic.description'));
      },
    });
  }

  const changeLanguage = (
    language: Language,
    setValue: (value: Language) => void,
  ) => {
    setValue(language);
    void applyLanguage(language);
  };

  return (
    <>
      <OnboardingProgress
        current={1}
        title={t('onboarding.profile.title')}
        hint={t('onboarding.profile.hint')}
      />
      <form
        className="flex flex-col gap-5"
        noValidate
        onSubmit={(event) => {
          void form.handleSubmit(save)(event);
        }}
      >
        <TextField
          label={t('profile.name')}
          autoComplete="name"
          placeholder={t('profile.namePlaceholder')}
          error={fieldError(t, form.formState.errors.name?.message)}
          {...form.register('name')}
        />
        <Controller
          control={form.control}
          name="language"
          render={({ field }) => (
            <SegmentedControl
              label={t('settings.language')}
              value={field.value}
              onChange={(language) => {
                changeLanguage(language, field.onChange);
              }}
              options={LANGUAGES.map((language) => ({
                value: language,
                label: LANGUAGE_NAMES[language],
              }))}
            />
          )}
        />
        <Controller
          control={form.control}
          name="units"
          render={({ field }) => (
            <SegmentedControl
              label={t('settings.units')}
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: 'kg', label: t('settings.unitsKg') },
                { value: 'lb', label: t('settings.unitsLb') },
              ]}
            />
          )}
        />
        <SelectField
          label={t('settings.timeZone')}
          error={fieldError(t, form.formState.errors.timeZone?.message)}
          {...form.register('timeZone')}
        >
          {zones.map((zone) => (
            <option key={zone} value={zone}>
              {zone}
            </option>
          ))}
        </SelectField>
        <Button type="submit" fullWidth loading={updateCurrentUser.isPending}>
          {t('onboarding.next')}
        </Button>
      </form>
      <Button
        type="button"
        variant="ghost"
        fullWidth
        loading={signOut.isPending}
        onClick={() => {
          signOut.mutate();
        }}
      >
        {t('onboarding.signOut')}
      </Button>
    </>
  );
}

export { OnboardingProfileStep };
