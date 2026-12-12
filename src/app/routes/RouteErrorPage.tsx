import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { isChunkLoadError, reloadApp } from '@/app/pwa/chunk-reload';
import { Button, Text } from '@/shared/ui';

export function RouteErrorPage({ error, reset }: ErrorComponentProps) {
  const { t } = useTranslation();
  const router = useRouter();

  const handleRetry = () => {
    if (isChunkLoadError(error)) {
      reloadApp();
      return;
    }
    reset();
    void router.invalidate();
  };

  return (
    <main className="flex flex-1 flex-col justify-center gap-4 px-4">
      <Text as="h1" size="2xl" weight="semibold">
        {t('errors.generic.title')}
      </Text>
      <Text tone="muted">{t('errors.generic.description')}</Text>
      <Button type="button" className="self-start" onClick={handleRetry}>
        {t('common.retry')}
      </Button>
    </main>
  );
}
