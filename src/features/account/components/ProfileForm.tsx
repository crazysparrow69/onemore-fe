import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useUpdateCurrentUser } from '@/features/account/api/use-update-current-user';
import {
  BIO_MAX_LENGTH,
  profileSchema,
  type ProfileValues,
} from '@/features/account/model/schema';
import type { CurrentUser, UserPatch } from '@/entities/user';
import { fieldError, toast } from '@/shared/lib';
import { hasErrorCode } from '@/shared/api';
import { AvatarField } from '@/features/account/components/AvatarField';
import { Button, Text, TextField } from '@/shared/ui';

function valuesOf(user: CurrentUser): ProfileValues {
  return {
    name: user.name ?? '',
    nickname: user.nickname ?? '',
    bio: user.bio ?? '',
  };
}

function orNull(value: string): string | null {
  return value === '' ? null : value;
}

function ProfileForm({ user }: { user: CurrentUser }) {
  const { t } = useTranslation();
  const updateCurrentUser = useUpdateCurrentUser();
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: valuesOf(user),
  });
  const { dirtyFields } = form.formState;

  function save(values: ProfileValues): void {
    if (user.nickname && values.nickname === '') {
      form.setError('nickname', { message: 'validation.nicknamePermanent' });
      return;
    }
    const patch: UserPatch = {};
    if (dirtyFields.bio) {
      patch.bio = orNull(values.bio);
    }
    if (dirtyFields.name) {
      patch.name = orNull(values.name);
    }
    if (dirtyFields.nickname) {
      patch.nickname = orNull(values.nickname);
    }
    updateCurrentUser.mutate(patch, {
      onSuccess: (saved) => {
        form.reset(valuesOf(saved));
        toast.success(t('profile.saved'));
      },
      onError: (error) => {
        if (hasErrorCode(error, 'NICKNAME_TAKEN')) {
          form.setError('nickname', { message: 'validation.nicknameTaken' });
          return;
        }
        toast.error(t('errors.generic.description'));
      },
    });
  }

  const name = useWatch({ control: form.control, name: 'name' });
  const nickname = useWatch({ control: form.control, name: 'nickname' });
  const preview = { name, nickname, email: user.email };

  return (
    <form
      className="flex flex-col gap-5"
      noValidate
      onSubmit={(event) => {
        void form.handleSubmit(save)(event);
      }}
    >
      <div className="flex justify-center">
        <AvatarField user={{ ...user, ...preview }} />
      </div>
      <TextField
        label={t('profile.name')}
        autoComplete="name"
        placeholder={t('profile.namePlaceholder')}
        error={fieldError(t, form.formState.errors.name?.message)}
        {...form.register('name')}
      />
      <div className="flex flex-col gap-2">
        <TextField
          label={t('profile.nickname')}
          autoComplete="nickname"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder={t('profile.nicknamePlaceholder')}
          error={fieldError(t, form.formState.errors.nickname?.message)}
          {...form.register('nickname')}
        />
        <Text size="xs" tone="muted">
          {t('profile.nicknameHint')}
        </Text>
      </div>
      <TextField
        label={t('profile.bio')}
        maxLength={BIO_MAX_LENGTH}
        placeholder={t('profile.bioPlaceholder')}
        error={fieldError(t, form.formState.errors.bio?.message)}
        {...form.register('bio')}
      />
      <TextField
        label={t('profile.email')}
        type="email"
        value={user.email}
        readOnly
        disabled
      />
      <Button
        type="submit"
        fullWidth
        loading={updateCurrentUser.isPending}
        disabled={!form.formState.isDirty}
      >
        {t('profile.save')}
      </Button>
    </form>
  );
}

export { ProfileForm };
