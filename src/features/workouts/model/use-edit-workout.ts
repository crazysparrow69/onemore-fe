import { useRouter } from '@tanstack/react-router';
import { useCurrentUser } from '@/entities/user/api/use-auth';
import { useFieldsOf } from '@/features/templates/model/use-launch';
import {
  useDraftStore,
  useWorkoutDraft,
} from '@/entities/training/model/draft-store';
import type { WorkoutSource } from '@/entities/training/model/draft';

export function useEditWorkout() {
  const router = useRouter();
  const user = useCurrentUser();
  const fieldsOf = useFieldsOf();
  const draft = useWorkoutDraft(user.data?.id);
  const startEdit = useDraftStore((state) => state.startEdit);
  const ready = user.data !== undefined && fieldsOf !== null;

  function edit(workout: WorkoutSource) {
    if (!user.data || !fieldsOf) {
      return;
    }
    startEdit(user.data.id, workout, user.data.units, fieldsOf);
    void router.navigate({ to: '/workout' });
  }

  return { ready, busy: draft !== null, edit };
}
