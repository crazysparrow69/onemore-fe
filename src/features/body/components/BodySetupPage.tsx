import { Navigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { BodyScreen } from '@/features/body/components/BodyScreen';
import { NutritionSetup } from '@/features/body/components/NutritionSetup';
import { SETUP_STEPS } from '@/features/body/model/setup-steps';
import { Text } from '@/shared/ui/text';

function BodySetupPage() {
  const { t } = useTranslation();

  return (
    <BodyScreen title={t('body.setupTitle')} backTo="/profile">
      {(user) => (
        <NutritionSetup
          units={user.units}
          whenComplete={<Navigate to="/body" replace />}
          heading={(step) => (
            <div className="flex flex-col gap-1">
              <Text size="sm" tone="muted">
                {t('body.setupHint')}
              </Text>
              <Text size="sm" tone="muted" numeric>
                {t('body.setupStep', {
                  current: step.number,
                  total: SETUP_STEPS,
                })}
              </Text>
              <Text as="h2" size="lg" weight="semibold">
                {step.title}
              </Text>
            </div>
          )}
        />
      )}
    </BodyScreen>
  );
}

export { BodySetupPage };
