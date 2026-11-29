import { Navigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { Units } from '@/entities/user/api/current-user.service';
import { NutritionSetup } from '@/features/body/components/NutritionSetup';
import { OnboardingProgress } from '@/features/onboarding/components/OnboardingProgress';
import { Button } from '@/shared/ui/button';

function OnboardingNutritionStep({
  units,
  onSkip,
}: {
  units: Units;
  onSkip: () => void;
}) {
  const { t } = useTranslation();

  return (
    <NutritionSetup
      units={units}
      whenComplete={
        <Navigate to="/onboarding" search={{ step: 'done' }} replace />
      }
      heading={(step) => (
        <OnboardingProgress
          current={step.number + 1}
          title={step.title}
          hint={t('onboarding.nutrition.hint')}
        />
      )}
      footer={
        <Button type="button" variant="ghost" fullWidth onClick={onSkip}>
          {t('onboarding.later')}
        </Button>
      }
    />
  );
}

export { OnboardingNutritionStep };
