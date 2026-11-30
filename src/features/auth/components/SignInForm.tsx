import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useEffect, type SubmitEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/button';
import { Text } from '@/shared/ui/text';
import { TextField } from '@/shared/ui/text-field';
import { useSignIn } from '@/entities/user/api/use-auth';
import { AuthScreen, OrDivider } from '@/features/auth/components/AuthScreen';
import { fieldError } from '@/shared/lib/field-error';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';
import { signInSchema, type SignInValues } from '@/features/auth/model/schema';

function reportProviderError(message: string): void {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('error')) {
    return;
  }
  toast.error(message);
  params.delete('error');
  params.delete('error_description');
  const search = params.toString();
  const next = `${window.location.pathname}${search.length > 0 ? `?${search}` : ''}${window.location.hash}`;
  window.history.replaceState(window.history.state, '', next);
}

function SignInForm() {
  const { t } = useTranslation();
  const signIn = useSignIn();
  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    reportProviderError(t('auth.errors.googleFailed'));
  }, [t]);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    void form.handleSubmit((values) => {
      signIn.mutate(values);
    })(event);
  };

  return (
    <AuthScreen title={t('auth.signIn.title')}>
      <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
        <TextField
          label={t('auth.signIn.email')}
          type="email"
          autoComplete="email"
          placeholder={t('auth.signIn.emailPlaceholder')}
          error={fieldError(t, form.formState.errors.email?.message)}
          {...form.register('email')}
        />
        <TextField
          label={t('auth.signIn.password')}
          type="password"
          autoComplete="current-password"
          placeholder={t('auth.signIn.passwordPlaceholder')}
          error={fieldError(t, form.formState.errors.password?.message)}
          {...form.register('password')}
        />
        <Text size="sm" tone="muted" className="text-right">
          <Link to="/forgot-password" className="text-primary">
            {t('auth.signIn.forgot')}
          </Link>
        </Text>
        <Button type="submit" fullWidth loading={signIn.isPending}>
          {t('auth.signIn.submit')}
        </Button>
      </form>
      <OrDivider />
      <GoogleSignInButton />
      <Text size="sm" tone="muted" className="mt-6 text-center">
        <Link to="/sign-up" className="text-primary">
          {t('auth.signIn.switch')}
        </Link>
      </Text>
    </AuthScreen>
  );
}

export { SignInForm };
