import { Navigate, useNavigate, useSearch } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Text } from '@/shared/ui/text';
import {
  useResendVerification,
  useVerifyEmail,
} from '@/entities/user/api/use-auth';
import { AuthScreen } from '@/features/auth/components/AuthScreen';
import { CodeForm } from '@/shared/ui/code-form';

function VerifyEmailPage() {
  const { email } = useSearch({ from: '/verify-email' });

  if (!email) {
    return <Navigate to="/sign-in" replace />;
  }
  return <VerifyEmailForm email={email} />;
}

function VerifyEmailForm({ email }: { email: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const verify = useVerifyEmail();
  const resend = useResendVerification();

  return (
    <AuthScreen title={t('auth.verify.title')}>
      <Text tone="muted" className="mb-6 text-center">
        {t('auth.verify.description', { email })}
      </Text>
      <CodeForm
        label={t('auth.verify.code')}
        placeholder={t('auth.verify.codePlaceholder')}
        submitLabel={t('auth.verify.submit')}
        resendLabel={t('auth.verify.resend')}
        resendInLabel={(seconds) => t('auth.verify.resendIn', { seconds })}
        secondaryAction={{
          label: t('auth.verify.changeEmail'),
          onClick: () => {
            void navigate({ to: '/sign-up' });
          },
        }}
        pending={verify.isPending}
        resendPending={resend.isPending}
        onSubmit={(code) => {
          verify.mutate({ email, code });
        }}
        onResend={() => {
          resend.mutate(email);
        }}
      />
    </AuthScreen>
  );
}

export { VerifyEmailPage };
