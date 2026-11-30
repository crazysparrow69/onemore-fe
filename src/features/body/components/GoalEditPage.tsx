import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useGoal } from '@/entities/body';
import type { Units } from '@/entities/user';
import { BodyScreen } from '@/features/body/components/BodyScreen';
import { GoalForm } from '@/features/body/components/GoalForm';
import { ErrorState, Skeleton } from '@/shared/ui';

function GoalEdit({ units }: { units: Units }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const goal = useGoal();

  if (goal.isError) {
    return (
      <ErrorState
        message={t('body.loadError')}
        onRetry={() => {
          void goal.refetch();
        }}
      />
    );
  }

  if (goal.isPending) {
    return <Skeleton className="h-64 w-full rounded-xl" aria-hidden />;
  }

  return (
    <GoalForm
      goal={goal.data}
      units={units}
      submitLabel={t('body.save')}
      onSaved={() => {
        void navigate({ to: '/body' });
      }}
    />
  );
}

function GoalEditPage() {
  const { t } = useTranslation();

  return (
    <BodyScreen title={t('body.editGoalTitle')} backTo="/body">
      {(user) => <GoalEdit units={user.units} />}
    </BodyScreen>
  );
}

export { GoalEditPage };
