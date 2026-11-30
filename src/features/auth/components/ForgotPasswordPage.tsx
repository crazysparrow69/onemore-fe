import { type SubmitEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/button';
import { Text } from '@/shared/ui/text';
import { TextField } from '@/shared/ui/text-field';
import { useRequestPasswordReset } from '@/entities/user/api/use-auth';
import { AuthScreen } from '@/features/auth/components/AuthScreen';
import { fieldError } from '@/shared/lib/field-error';
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from '@/features/auth/model/schema';

function ForgotPasswordPage() {
  const { t } = useTranslation();
  const request = useRequestPasswordReset();
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { email: '' },
  });

  const handleEmailSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    void form.handleSubmit((values) => {
      request.mutate(values.email);
    })(event);
  };

  return (
    <AuthScreen title={t('auth.forgot.title')}>
      <Text tone="muted" className="mb-6 text-center">
        {t('auth.forgot.description')}
      </Text>
      <form
        className="flex flex-col gap-5"
        noValidate
        onSubmit={handleEmailSubmit}
      >
        <TextField
          label={t('auth.forgot.email')}
          type="email"
          autoComplete="email"
          placeholder={t('auth.forgot.emailPlaceholder')}
          error={fieldError(t, form.formState.errors.email?.message)}
          {...form.register('email')}
        />
        <Button type="submit" fullWidth loading={request.isPending}>
          {t('auth.forgot.submit')}
        </Button>
      </form>
      <Text size="sm" tone="muted" className="mt-6 text-center">
        <Link to="/sign-in" className="text-primary">
          {t('auth.forgot.back')}
        </Link>
      </Text>
    </AuthScreen>
  );
}

export { ForgotPasswordPage };
