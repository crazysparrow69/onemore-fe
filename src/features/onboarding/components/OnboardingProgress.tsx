import { useTranslation } from 'react-i18next';
import { COUNTED_STEPS } from '@/features/onboarding/model/search';
import { Progress } from '@/shared/ui/progress';
import { Text } from '@/shared/ui/text';

function OnboardingProgress({
  current,
  title,
  hint,
}: {
  current: number;
  title: string;
  hint: string;
}) {
  const { t } = useTranslation();
  const step = t('onboarding.step', { current, total: COUNTED_STEPS });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Text size="sm" tone="muted" numeric>
          {step}
        </Text>
        <Progress
          value={current}
          max={COUNTED_STEPS}
          size="sm"
          aria-label={step}
        />
      </div>
      <div className="flex flex-col gap-1">
        <Text as="h1" size="xl" weight="semibold">
          {title}
        </Text>
        <Text size="sm" tone="muted">
          {hint}
        </Text>
      </div>
    </div>
  );
}

export { OnboardingProgress };
