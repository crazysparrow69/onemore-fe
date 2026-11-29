import { getRouteApi } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '@/entities/user/api/use-auth';
import { OnboardingDoneStep } from '@/features/onboarding/components/OnboardingDoneStep';
import { OnboardingNutritionStep } from '@/features/onboarding/components/OnboardingNutritionStep';
import { OnboardingProfileStep } from '@/features/onboarding/components/OnboardingProfileStep';
import type { OnboardingStep } from '@/features/onboarding/model/search';
import { ErrorState } from '@/shared/ui/error-state';
import { Skeleton } from '@/shared/ui/skeleton';

const route = getRouteApi('/onboarding');

function OnboardingPage() {
  const { t } = useTranslation();
  const { step = 'profile' } = route.useSearch();
  const navigate = route.useNavigate();
  const user = useCurrentUser();

  function goTo(next: OnboardingStep): void {
    void navigate({ search: { step: next } });
  }

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 pt-6 pb-8">
      {user.isPending ? (
        <Skeleton className="h-64 w-full rounded-xl" aria-hidden />
      ) : null}
      {user.isError ? (
        <ErrorState
          message={t('errors.generic.description')}
          onRetry={() => {
            void user.refetch();
          }}
        />
      ) : null}
      {user.data && step === 'profile' ? (
        <OnboardingProfileStep
          user={user.data}
          onNext={() => {
            goTo('nutrition');
          }}
        />
      ) : null}
      {user.data && step === 'nutrition' ? (
        <OnboardingNutritionStep
          units={user.data.units}
          onSkip={() => {
            goTo('done');
          }}
        />
      ) : null}
      {user.data && step === 'done' ? <OnboardingDoneStep /> : null}
    </main>
  );
}

export { OnboardingPage };
