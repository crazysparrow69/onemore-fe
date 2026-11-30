import { useRouter } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '@/entities/user/api/use-auth';
import { ProgramsSection } from '@/features/templates/components/ProgramsSection';
import { isEditing } from '@/entities/training/model/draft';
import {
  useDraftStore,
  useWorkoutDraft,
} from '@/entities/training/model/draft-store';
import { Button } from '@/shared/ui/button';
import { Text } from '@/shared/ui/text';

function TrainingPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useCurrentUser();
  const draft = useWorkoutDraft(user.data?.id);
  const startDraft = useDraftStore((state) => state.start);

  function start(userId: string) {
    if (!draft) {
      startDraft(userId);
    }
    void router.navigate({ to: '/workout' });
  }

  function startLabel() {
    if (!draft) {
      return t('training.start');
    }
    return isEditing(draft)
      ? t('training.continueEdit')
      : t('training.continue');
  }

  const startWorkout = () => {
    if (user.data) {
      start(user.data.id);
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 pt-4 pb-8">
      <Text as="h1" size="2xl" weight="semibold">
        {t('training.title')}
      </Text>

      <Button
        type="button"
        variant="card"
        size="auto"
        disabled={!user.data}
        leftIcon={<Plus className="size-6" aria-hidden />}
        className="gap-3 py-4"
        onClick={startWorkout}
      >
        {startLabel()}
      </Button>

      <ProgramsSection />
    </main>
  );
}

export { TrainingPage };
