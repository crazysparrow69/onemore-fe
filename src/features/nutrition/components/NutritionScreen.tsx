import { ArrowLeft } from 'lucide-react';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/shared/ui/icon-button';
import { Text } from '@/shared/ui/text';

function NutritionScreen({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
      <header className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
        <IconButton aria-label={t('common.back')} onClick={onBack}>
          <ArrowLeft aria-hidden />
        </IconButton>
        <Text
          as="h1"
          size="lg"
          weight="semibold"
          className="truncate text-center"
        >
          {title}
        </Text>
        <span className="size-10" aria-hidden />
      </header>
      {children}
    </main>
  );
}

export { NutritionScreen };
