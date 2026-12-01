import { useTranslation } from 'react-i18next';
import { WorkoutOptions } from '@/features/posts/components/WorkoutOptions';
import { BottomSheet } from '@/shared/ui';

function WorkoutPickerSheet({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (workoutId: string) => void;
}) {
  const { t } = useTranslation();

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('posts.chooseWorkout')}
    >
      <WorkoutOptions onPick={onPick} />
    </BottomSheet>
  );
}

export { WorkoutPickerSheet };
