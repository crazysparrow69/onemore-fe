import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useBody,
  useGoal,
  useLatestWeight,
} from '@/entities/body/api/use-body';
import type { Units } from '@/entities/user/api/current-user.service';
import { BodyForm } from '@/features/body/components/BodyForm';
import { GoalForm } from '@/features/body/components/GoalForm';
import { WeightForm } from '@/features/body/components/WeightForm';
import { STEP_TITLES, type SetupStep } from '@/features/body/model/setup-steps';
import { ErrorState } from '@/shared/ui/error-state';
import { Skeleton } from '@/shared/ui/skeleton';

function NutritionSetup({
  units,
  heading,
  whenComplete,
  footer,
}: {
  units: Units;
  heading: (step: SetupStep) => ReactNode;
  whenComplete: ReactNode;
  footer?: ReactNode;
}) {
  const { t } = useTranslation();
  const body = useBody();
  const goal = useGoal();
  const weight = useLatestWeight();
  const queries = [body, goal, weight];

  if (queries.some((query) => query.isError)) {
    return (
      <div className="flex flex-col gap-5">
        <ErrorState
          message={t('body.loadError')}
          onRetry={() => {
            for (const query of queries) {
              void query.refetch();
            }
          }}
        />
        {footer}
      </div>
    );
  }

  if (queries.some((query) => query.isPending)) {
    return <Skeleton className="h-64 w-full rounded-xl" aria-hidden />;
  }

  if (body.data && goal.data && weight.data) {
    return whenComplete;
  }

  const index = !body.data ? 0 : !goal.data ? 1 : 2;

  return (
    <div className="flex flex-col gap-5">
      {heading({ number: index + 1, title: t(STEP_TITLES[index]) })}
      {index === 0 ? (
        <BodyForm key="body" body={null} submitLabel={t('body.next')} />
      ) : null}
      {index === 1 ? (
        <GoalForm
          key="goal"
          goal={null}
          units={units}
          submitLabel={t('body.next')}
        />
      ) : null}
      {index === 2 ? (
        <WeightForm key="weight" entry={null} units={units} />
      ) : null}
      {footer}
    </div>
  );
}

export { NutritionSetup };
