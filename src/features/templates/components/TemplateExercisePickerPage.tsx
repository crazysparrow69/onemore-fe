import { getRouteApi, Navigate, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '@/entities/user/api/use-auth';
import type { ExerciseListItem } from '@/entities/exercise/api/exercises.service';
import { useExerciseDictionaries } from '@/entities/exercise/api/use-exercises';
import { ExerciseCatalog } from '@/features/exercises/components/ExerciseListPage';
import {
  useEditorStore,
  useTemplateEditor,
} from '@/features/templates/model/editor-store';
import { MAX_EXERCISES } from '@/entities/training/model/draft';

const route = getRouteApi('/programs/add');

function TemplateExercisePickerPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const user = useCurrentUser();
  const editor = useTemplateEditor(user.data?.id);
  const dictionaries = useExerciseDictionaries();
  const addExercises = useEditorStore((state) => state.addExercises);
  const [selected, setSelected] = useState<Map<string, ExerciseListItem>>(
    () => new Map(),
  );

  if (!user.isPending && !editor) {
    return <Navigate to="/training" replace />;
  }

  const room = MAX_EXERCISES - (editor?.exercises.length ?? 0);

  function toggle(exercise: ExerciseListItem) {
    setSelected((current) => {
      const next = new Map(current);
      if (next.has(exercise.id)) {
        next.delete(exercise.id);
      } else if (next.size < room) {
        next.set(exercise.id, exercise);
      }
      return next;
    });
  }

  function back() {
    if (!editor) {
      return;
    }
    if (editor.mode === 'edit') {
      void router.navigate({
        to: '/programs/$programId/edit',
        params: { programId: editor.templateId },
        replace: true,
      });
    } else {
      void router.navigate({ to: '/programs/new', replace: true });
    }
  }

  function confirm() {
    const types = dictionaries.data?.types ?? [];
    addExercises(
      [...selected.values()].map((item) => ({
        exerciseId: item.id,
        name: item.name,
        image: item.image,
        type: item.type,
        custom: item.custom,
        fields: types.find((type) => type.id === item.type)?.fields ?? [],
      })),
    );
    back();
  }

  const updateSearch = (
    update: (
      previous: import('../../../entities/exercise/model/catalog-search').CatalogSearch,
    ) => import('../../../entities/exercise/model/catalog-search').CatalogSearch,
  ) => {
    void navigate({
      search: (previous) => update(previous),
      replace: true,
    });
  };

  return (
    <ExerciseCatalog
      search={search}
      onSearchChange={updateSearch}
      pick={{
        title: t('templates.pickerTitle'),
        onBack: back,
        selected,
        onToggle: toggle,
        confirmLabel: t('workout.addCount', { count: selected.size }),
        onConfirm: confirm,
      }}
    />
  );
}

export { TemplateExercisePickerPage };
