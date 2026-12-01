import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn, useGoBack } from '@/shared/lib';
import { IconButton } from '@/shared/ui/icon-button';
import { Text } from '@/shared/ui/text';

function ScreenHeader({
  title,
  onBack,
  actions,
  centered = false,
}: {
  title?: string;
  centered?: boolean;
  onBack?: () => void;
  actions?: ReactNode;
}) {
  const { t } = useTranslation();
  const goBack = useGoBack();

  return (
    <header className="flex items-center gap-3">
      <IconButton aria-label={t('common.back')} onClick={onBack ?? goBack}>
        <ArrowLeft aria-hidden />
      </IconButton>
      <Text
        as="h1"
        size="xl"
        weight="semibold"
        className={cn(
          'min-w-0 truncate',
          centered && 'flex-1 pr-13 text-center',
        )}
      >
        {title}
      </Text>
      {actions ? (
        <div className="ml-auto flex items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}

export { ScreenHeader };
