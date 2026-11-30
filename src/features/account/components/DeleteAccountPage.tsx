import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccountScreen } from '@/features/account/components/AccountScreen';
import {
  useDeleteAccount,
  useRequestDeletionCode,
} from '@/entities/user/api/use-account-deletion';
import { Button } from '@/shared/ui/button';
import { CodeForm } from '@/shared/ui/code-form';
import { Text } from '@/shared/ui/text';

type Step = 'confirm' | 'code';

function DeleteAccountPage() {
  const { t } = useTranslation();

  return (
    <AccountScreen title={t('settings.delete.title')}>
      {(user) => <DeleteAccountFlow email={user.email} />}
    </AccountScreen>
  );
}

function DeleteAccountFlow({ email }: { email: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('confirm');
  const requestCode = useRequestDeletionCode();
  const deleteAccount = useDeleteAccount();

  const leave = () => {
    void navigate({ to: '/settings' });
  };

  const requestDeletionCode = () => {
    requestCode.mutate(undefined, {
      onSuccess: () => {
        setStep('code');
      },
    });
  };

  if (step === 'confirm') {
    return (
      <>
        <Text tone="muted">{t('settings.delete.description')}</Text>
        <Text tone="danger" weight="medium">
          {t('settings.delete.warning')}
        </Text>
        <Button
          type="button"
          variant="danger"
          fullWidth
          loading={requestCode.isPending}
          onClick={requestDeletionCode}
        >
          {t('settings.delete.send', { email })}
        </Button>
        <Button type="button" variant="ghost" fullWidth onClick={leave}>
          {t('common.cancel')}
        </Button>
      </>
    );
  }

  return (
    <>
      <Text tone="muted">
        {t('settings.delete.codeDescription', { email })}
      </Text>
      <CodeForm
        label={t('settings.delete.code')}
        placeholder={t('settings.delete.codePlaceholder')}
        submitLabel={t('settings.delete.confirm')}
        submitVariant="danger"
        autoSubmit={false}
        resendLabel={t('settings.delete.resend')}
        resendInLabel={(seconds) => t('settings.delete.resendIn', { seconds })}
        secondaryAction={{ label: t('common.cancel'), onClick: leave }}
        pending={deleteAccount.isPending}
        resendPending={requestCode.isPending}
        onSubmit={(code) => {
          deleteAccount.mutate(code);
        }}
        onResend={() => {
          requestCode.mutate();
        }}
      />
    </>
  );
}

export { DeleteAccountPage };
