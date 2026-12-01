import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Button, Card, Text } from '@/shared/ui';

function NicknameRequired() {
  const { t } = useTranslation();

  return (
    <Card className="items-start">
      <div className="flex flex-col gap-1">
        <Text weight="medium">{t('social.nickname.title')}</Text>
        <Text size="sm" tone="muted">
          {t('social.nickname.hint')}
        </Text>
      </div>
      <Button asChild>
        <Link to="/profile/edit">{t('social.nickname.action')}</Link>
      </Button>
    </Card>
  );
}

export { NicknameRequired };
