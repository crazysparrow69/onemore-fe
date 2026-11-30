import { zodResolver } from '@hookform/resolvers/zod';
import { Navigate, useNavigate, useSearch } from '@tanstack/react-router';
import { useState, type SubmitEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/button';
import { Text } from '@/shared/ui/text';
import { TextField } from '@/shared/ui/text-field';
import {
  useCheckResetCode,
  useRequestPasswordReset,
  useResetPassword,
} from '@/entities/user/api/use-auth';
import { AuthScreen } from '@/features/auth/components/AuthScreen';
import { CodeForm } from '@/shared/ui/code-form';
import { fieldError } from '@/shared/lib/field-error';
import {
  newPasswordSchema,
  type NewPasswordValues,
} from '@/features/auth/model/schema';

function ResetPasswordPage() {
  const { email } = useSearch({ from: '/reset-password' });

  if (!email) {
    return <Navigate to="/forgot-password" replace />;
  }
  return <ResetPasswordFlow email={email} />;
}

function ResetPasswordFlow({ email }: { email: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [code, setCode] = useState<string | null>(null);
  const check = useCheckResetCode();
  const resend = useRequestPasswordReset({ navigateAfter: false });

  if (code !== null) {
    return (
      <NewPasswordForm
        email={email}
        code={code}
        onCodeRejected={() => {
          setCode(null);
        }}
      />
    );
  }

  const checkCode = (value: string) => {
    check.mutate(
      { email, code: value },
      {
        onSuccess: () => {
          setCode(value);
        },
      },
    );
  };
  return (
    <AuthScreen title={t('auth.reset.codeTitle')}>
      <Text tone="muted" className="mb-6 text-center">
        {t('auth.reset.codeDescription', { email })}
      </Text>
      <CodeForm
        label={t('auth.reset.code')}
        placeholder={t('auth.reset.codePlaceholder')}
        submitLabel={t('auth.reset.codeSubmit')}
        resendLabel={t('auth.reset.resend')}
        resendInLabel={(seconds) => t('auth.reset.resendIn', { seconds })}
        secondaryAction={{
          label: t('auth.reset.changeEmail'),
          onClick: () => {
            void navigate({ to: '/forgot-password' });
          },
        }}
        pending={check.isPending}
        resendPending={resend.isPending}
        onSubmit={checkCode}
        onResend={() => {
          resend.mutate(email);
        }}
      />
    </AuthScreen>
  );
}

function NewPasswordForm({
  email,
  code,
  onCodeRejected,
}: {
  email: string;
  code: string;
  onCodeRejected: () => void;
}) {
  const { t } = useTranslation();
  const reset = useResetPassword({ onCodeRejected });
  const form = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { password: '' },
  });

  const handlePasswordSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    void form.handleSubmit((values) => {
      reset.mutate({ email, code, password: values.password });
    })(event);
  };

  return (
    <AuthScreen title={t('auth.reset.passwordTitle')}>
      <Text tone="muted" className="mb-6 text-center">
        {t('auth.reset.passwordDescription', { email })}
      </Text>
      <form
        className="flex flex-col gap-5"
        noValidate
        onSubmit={handlePasswordSubmit}
      >
        <TextField
          label={t('auth.reset.password')}
          type="password"
          autoComplete="new-password"
          placeholder={t('auth.reset.passwordPlaceholder')}
          autoFocus
          error={fieldError(t, form.formState.errors.password?.message)}
          {...form.register('password')}
        />
        <Button type="submit" fullWidth loading={reset.isPending}>
          {t('auth.reset.passwordSubmit')}
        </Button>
      </form>
    </AuthScreen>
  );
}

export { ResetPasswordPage };
