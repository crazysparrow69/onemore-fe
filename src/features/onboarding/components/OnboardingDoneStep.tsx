import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useTarget } from '@/entities/nutrition/api/use-target';
import type { Target } from '@/entities/nutrition/model/schemas';
import { formatNumber } from '@/entities/training/model/format';
import { useToday } from '@/entities/user/api/use-today';
import { useCompleteOnboarding } from '@/features/onboarding/api/use-complete-onboarding';
import { toast } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';
import { Stat } from '@/shared/ui/stat';
import { Text } from '@/shared/ui/text';

function TargetSummary({ target }: { target: Target }) {
  const { t, i18n } = useTranslation();
  const grams = t('target.gramsShort');

  return (
    <Card as="section">
      <Text as="h2" size="lg" weight="semibold">
        {t('onboarding.done.target')}
      </Text>
      <Text as="p" size="3xl" weight="semibold" numeric>
        {formatNumber(target.caloriesKcal, i18n.language)} {t('target.kcal')}
      </Text>
      <dl className="grid grid-cols-3">
        <Stat label={t('target.protein')} numeric>
          {formatNumber(target.proteinG, i18n.language)} {grams}
        </Stat>
        <Stat label={t('target.fat')} numeric>
          {formatNumber(target.fatG, i18n.language)} {grams}
        </Stat>
        <Stat label={t('target.carbs')} numeric>
          {formatNumber(target.carbsG, i18n.language)} {grams}
        </Stat>
      </dl>
    </Card>
  );
}

function OnboardingDoneStep() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const today = useToday();
  const target = useTarget(today());
  const complete = useCompleteOnboarding();

  function start(): void {
    complete.mutate(undefined, {
      onSuccess: () => {
        void navigate({ to: '/', replace: true });
      },
      onError: () => {
        toast.error(t('errors.generic.description'));
      },
    });
  }

  function renderTarget() {
    if (target.isPending) {
      return <Skeleton className="h-36 w-full rounded-xl" aria-hidden />;
    }
    if (target.data) {
      return <TargetSummary target={target.data} />;
    }
    return <Text tone="muted">{t('onboarding.done.noTarget')}</Text>;
  }

  return (
    <>
      <Text as="h1" size="xl" weight="semibold">
        {t('onboarding.done.title')}
      </Text>
      {renderTarget()}
      <Button
        type="button"
        fullWidth
        loading={complete.isPending}
        onClick={start}
      >
        {t('onboarding.done.start')}
      </Button>
    </>
  );
}

export { OnboardingDoneStep };
