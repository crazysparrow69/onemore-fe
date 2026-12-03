import { useTranslation } from 'react-i18next';
import { Card, Text } from '@/shared/ui';

function SocialBlockedNotice({ reason }: { reason: string | null }) {
  const { t } = useTranslation();

  return (
    <Card role="status" className="items-start">
      <Text weight="semibold">{t('social.blocked.title')}</Text>
      {reason ? (
        <Text size="sm">
          {t('social.blocked.reason')}: {reason}
        </Text>
      ) : null}
      <Text size="sm" tone="muted">
        {t('social.blocked.hint')}
      </Text>
    </Card>
  );
}

export { SocialBlockedNotice };
