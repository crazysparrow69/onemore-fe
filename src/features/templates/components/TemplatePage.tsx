import { getRouteApi, Link, useRouter } from '@tanstack/react-router';
import { ArrowLeft, Ellipsis } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TemplateExerciseSection } from '@/features/templates/components/TemplateExerciseSection';
import { useCurrentUser } from '@/entities/user/api/use-auth';
import { useTemplate } from '@/features/templates/api/use-templates';
import { StartDraftSheet } from '@/features/templates/components/StartDraftSheet';
import { useStartProgram } from '@/features/templates/model/use-start-program';
import { TemplateMenu } from '@/features/templates/components/TemplateMenu';
import { lastPerformedLabel } from '@/features/templates/model/summary';
import { hasErrorCode } from '@/shared/api/error';
import { Button } from '@/shared/ui/button';
import { ErrorState, NotFoundState } from '@/shared/ui/error-state';
import { IconButton } from '@/shared/ui/icon-button';
import { Skeleton } from '@/shared/ui/skeleton';
import { Text } from '@/shared/ui/text';

const route = getRouteApi('/programs/$programId');

function TemplatePage() {
  const { t, i18n } = useTranslation();
  const { programId } = route.useParams();
  const router = useRouter();
  const user = useCurrentUser();
  const template = useTemplate(programId);
  const start = useStartProgram();
  const [menuOpen, setMenuOpen] = useState(false);
  const units = user.data?.units ?? 'kg';
  const data = template.data;
  const notFound = hasErrorCode(template.error, 'TEMPLATE_NOT_FOUND');

  function goBack() {
    void router.navigate({ to: '/training', replace: true });
  }

  const last = data
    ? lastPerformedLabel(data, new Date(), i18n.language, t)
    : null;

  function renderError() {
    if (notFound) {
      return (
        <NotFoundState className="px-4 py-4" message={t('templates.notFound')}>
          <Link to="/training">{t('templates.toTraining')}</Link>
        </NotFoundState>
      );
    }
    return (
      <ErrorState
        className="px-4 py-4"
        onRetry={() => {
          void template.refetch();
        }}
      />
    );
  }

  return (
    <main className="flex flex-1 flex-col pb-8">
      <header className="flex items-center justify-between px-4 pt-4 pb-3">
        <IconButton aria-label={t('common.back')} onClick={goBack}>
          <ArrowLeft aria-hidden />
        </IconButton>
        {data ? (
          <IconButton
            aria-label={t('templates.menu', { name: data.name })}
            onClick={() => {
              setMenuOpen(true);
            }}
          >
            <Ellipsis aria-hidden />
          </IconButton>
        ) : null}
      </header>

      {template.isPending ? (
        <div className="flex flex-col gap-4 px-4" aria-hidden>
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : null}

      {template.isError ? renderError() : null}

      {data ? (
        <>
          <div className="flex flex-col gap-1 px-4">
            <Text as="h1" size="xl" weight="semibold">
              {data.name}
            </Text>
            <Text size="sm" tone="muted">
              {last ?? t('templates.neverPerformed')}
            </Text>
            {data.notes ? (
              <Text className="mt-2 whitespace-pre-wrap">{data.notes}</Text>
            ) : null}
          </div>

          <div className="mt-4 flex flex-col divide-y divide-border border-t border-border">
            {data.exercises.map((exercise, position) => (
              <TemplateExerciseSection
                key={`${exercise.exerciseId}-${String(position)}`}
                exercise={exercise}
                units={units}
              />
            ))}
          </div>

          <div className="sticky bottom-0 mt-4 bg-background px-4 pt-3 pb-4">
            <Button
              type="button"
              size="lg"
              fullWidth
              disabled={!start.ready}
              onClick={() => {
                start.begin(data);
              }}
            >
              {t('templates.start')}
            </Button>
          </div>
        </>
      ) : null}

      <TemplateMenu
        template={menuOpen ? (data ?? null) : null}
        onClose={() => {
          setMenuOpen(false);
        }}
        onDeleted={goBack}
      />
      <StartDraftSheet {...start.sheet} />
    </main>
  );
}

export { TemplatePage };
