import { zodResolver } from '@hookform/resolvers/zod';
import { getRouteApi, Link, useRouter } from '@tanstack/react-router';
import { useState, type SubmitEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  useExerciseDictionaries,
  type ExerciseOption,
} from '@/entities/exercise';
import {
  isAborted,
  mediaErrorKey,
  mediaUrl,
  useImagePreparation,
  useMediaUpload,
} from '@/entities/media';
import type { CatalogDetails } from '@/features/admin/api/admin.service';
import {
  useAdminExercise,
  useSaveCatalogExercise,
  useSetCatalogArchived,
} from '@/features/admin/api/use-admin';
import { CatalogPhotoField } from '@/features/admin/components/CatalogPhotoField';
import { ChipGroup } from '@/features/admin/components/ChipGroup';
import {
  CATALOG_LOCALES,
  catalogFormSchema,
  catalogValuesOf,
  emptyCatalogValues,
  localesWithErrors,
  toCatalogInput,
  togglePrimary,
  toggleItem,
  type CatalogFormValues,
  type CatalogLocale,
} from '@/features/admin/model/catalog-form';
import { adminErrorKey } from '@/features/admin/model/errors';
import { useAdminErrorToast } from '@/features/admin/model/use-admin-error';
import { hasErrorCode, isApiError } from '@/shared/api';
import { newId, toast } from '@/shared/lib';
import {
  Button,
  ErrorState,
  NotFoundState,
  ScreenHeader,
  SegmentedControl,
  SelectField,
  Skeleton,
  Text,
  TextField,
  Textarea,
} from '@/shared/ui';

const editRoute = getRouteApi('/admin/exercises/$exerciseId');

function OptionalSelect({
  label,
  options,
  ...field
}: {
  label: string;
  options: readonly ExerciseOption[];
} & ReturnType<ReturnType<typeof useForm<CatalogFormValues>>['register']>) {
  const { t } = useTranslation();

  return (
    <SelectField label={label} {...field}>
      <option value="">{t('admin.catalog.notSet')}</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </SelectField>
  );
}

function CatalogForm({
  exerciseId,
  details,
}: {
  exerciseId: string;
  details?: CatalogDetails;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const dictionaries = useExerciseDictionaries();
  const save = useSaveCatalogExercise();
  const archive = useSetCatalogArchived();
  const showError = useAdminErrorToast();
  const initial = details ? catalogValuesOf(details) : emptyCatalogValues();
  const form = useForm<CatalogFormValues>({
    resolver: zodResolver(catalogFormSchema),
    mode: 'onChange',
    defaultValues: initial,
  });
  const values = useWatch({ control: form.control });
  const { errors, isValid } = form.formState;
  const [locale, setLocale] = useState<CatalogLocale>('uk');
  const photoUpload = useMediaUpload('exercise_photo');
  const photoPreparation = useImagePreparation();
  const photoBusy = photoUpload.uploading || photoPreparation.preparing;
  const [photoUrl, setPhotoUrl] = useState<string | null>(() => {
    const [key] = details?.imageKeys ?? [];
    return key ? mediaUrl(key, 'exercise_photo') : null;
  });
  const archived = details?.archivedAt != null;
  const typeLocked = details?.typeLocked ?? false;

  const data = dictionaries.data;
  const allMuscles = (data?.muscleGroups ?? []).flatMap(
    (group) => group.muscles,
  );
  const primary = values.primary ?? [];
  const secondary = values.secondary ?? [];

  const setField = (field: 'primary' | 'secondary', value: string[]) => {
    form.setValue(field, value, { shouldDirty: true, shouldValidate: true });
  };

  const togglePrimaryMuscle = (id: string) => {
    const muscle = allMuscles.find((item) => item.id === id);
    if (!muscle) {
      return;
    }
    const next = togglePrimary(primary, muscle, allMuscles);
    setField('primary', next);
    setField(
      'secondary',
      secondary.filter((item) => !next.includes(item)),
    );
  };

  async function pickPhoto(file: File) {
    try {
      const ready = await photoPreparation.prepare(file);
      const uploaded = await photoUpload.start(ready);
      setPhotoUrl(uploaded.previewUrl);
      form.setValue('photoId', uploaded.id, { shouldDirty: true });
    } catch (error) {
      if (!isAborted(error)) {
        toast.error(t(mediaErrorKey(error)));
      }
    }
  }

  function removePhoto() {
    setPhotoUrl(null);
    form.setValue('photoId', null, { shouldDirty: true });
  }

  function leave() {
    void router.navigate({ to: '/admin/exercises' });
  }

  function submitValues(input: CatalogFormValues) {
    save.mutate(
      { id: exerciseId, body: toCatalogInput(input) },
      {
        onSuccess: () => {
          toast.success(t('admin.catalog.saved'));
          leave();
        },
        onError: (error) => {
          if (isApiError(error) && hasErrorCode(error, 'VALIDATION_FAILED')) {
            toast.error(t('exerciseForm.checkFields'));
            return;
          }
          toast.error(t(adminErrorKey(error)));
        },
      },
    );
  }

  const submit = () => {
    void form.handleSubmit(submitValues)();
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (data && !photoBusy) {
      submit();
    }
  };

  const toggleArchived = () => {
    archive.mutate(
      { id: exerciseId, archived: !archived },
      {
        onSuccess: () => {
          toast.success(
            t(archived ? 'admin.catalog.restored' : 'admin.catalog.archived'),
          );
          leave();
        },
        onError: showError,
      },
    );
  };

  const secondaryChoices = (data?.muscleGroups ?? [])
    .flatMap((group) => group.muscles)
    .filter((muscle) => !muscle.primaryOnly && !primary.includes(muscle.id));
  const badLocales = localesWithErrors({ en: errors.en, uk: errors.uk });
  const fieldErrors = errors[locale];

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-10">
      <ScreenHeader
        title={t(
          details ? 'admin.catalog.titleEdit' : 'admin.catalog.titleNew',
        )}
        actions={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="px-2 text-primary"
            disabled={!isValid || !data || photoBusy}
            loading={save.isPending}
            onClick={submit}
          >
            {t('exerciseForm.save')}
          </Button>
        }
      />

      {archived ? (
        <Text tone="warning">{t('admin.catalog.archivedNotice')}</Text>
      ) : null}
      {details ? (
        <Text size="sm" tone="muted">
          {t('admin.catalog.usersCount', { count: details.usersCount })}
          {details.curated ? ` · ${t('admin.catalog.curatedHint')}` : ''}
        </Text>
      ) : null}

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <CatalogPhotoField
          url={photoUrl}
          uploading={photoBusy}
          progress={photoUpload.progress}
          onPick={(file) => {
            void pickPhoto(file);
          }}
          onRemove={removePhoto}
        />

        <SegmentedControl
          label={t('admin.catalog.language')}
          value={locale}
          onChange={setLocale}
          options={CATALOG_LOCALES.map((value) => ({
            value,
            label: `${t(`admin.catalog.locales.${value}`)}${
              badLocales.includes(value) ? ' •' : ''
            }`,
          }))}
        />
        <TextField
          key={`${locale}-name`}
          label={t('exerciseForm.name')}
          variant="outline"
          autoComplete="off"
          error={fieldErrors?.name ? t('exerciseForm.errors.name') : undefined}
          {...form.register(`${locale}.name`)}
        />
        <TextField
          key={`${locale}-aliases`}
          label={t('admin.catalog.aliases')}
          variant="outline"
          autoComplete="off"
          placeholder={t('admin.catalog.aliasesHint')}
          error={
            fieldErrors?.aliases ? t('admin.catalog.errors.aliases') : undefined
          }
          {...form.register(`${locale}.aliases`)}
        />
        <div className="flex flex-col gap-2">
          <Text as="label" htmlFor="catalog-steps" size="sm" tone="muted">
            {t('exerciseForm.instructions')}
          </Text>
          <Textarea
            key={`${locale}-steps`}
            id="catalog-steps"
            placeholder={t('exerciseForm.instructionsHint')}
            aria-invalid={fieldErrors?.steps ? true : undefined}
            {...form.register(`${locale}.steps`)}
          />
          {fieldErrors?.steps ? (
            <Text size="sm" tone="danger">
              {t('exerciseForm.errors.instructions')}
            </Text>
          ) : null}
        </div>

        <SelectField
          label={t('exerciseForm.type')}
          disabled={typeLocked}
          error={errors.type ? t('exerciseForm.errors.muscles') : undefined}
          {...form.register('type')}
        >
          <option value="">{t('exerciseForm.choose')}</option>
          {(data?.types ?? []).map((type) => (
            <option key={type.id} value={type.id}>
              {type.label}
            </option>
          ))}
        </SelectField>
        {typeLocked ? (
          <Text size="sm" tone="muted">
            {t('exerciseForm.typeLockedHint')}
          </Text>
        ) : null}
        <SelectField
          label={t('exerciseForm.equipment')}
          {...form.register('equipment')}
        >
          {(data?.equipment ?? []).map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </SelectField>
        <ChipGroup
          label={t('exerciseForm.primaryMuscle')}
          chips={allMuscles}
          selected={primary}
          error={errors.primary ? t('exerciseForm.errors.muscles') : undefined}
          onToggle={togglePrimaryMuscle}
        />
        <ChipGroup
          label={t('exerciseForm.secondaryMuscles')}
          chips={secondaryChoices}
          selected={secondary}
          onToggle={(id) => {
            setField('secondary', toggleItem(secondary, id));
          }}
        />
        <OptionalSelect
          label={t('admin.catalog.category')}
          options={data?.categories ?? []}
          {...form.register('category')}
        />
        <OptionalSelect
          label={t('admin.catalog.level')}
          options={data?.levels ?? []}
          {...form.register('level')}
        />
        <OptionalSelect
          label={t('admin.catalog.force')}
          options={data?.forces ?? []}
          {...form.register('force')}
        />
        <OptionalSelect
          label={t('admin.catalog.mechanic')}
          options={data?.mechanics ?? []}
          {...form.register('mechanic')}
        />
      </form>

      {details ? (
        <Button
          type="button"
          variant={archived ? 'secondary' : 'destructive'}
          loading={archive.isPending}
          onClick={toggleArchived}
        >
          {t(archived ? 'admin.catalog.restore' : 'admin.catalog.archive')}
        </Button>
      ) : null}
    </main>
  );
}

function CatalogNewPage() {
  const [exerciseId] = useState(() => newId());

  return <CatalogForm exerciseId={exerciseId} />;
}

function CatalogEditPage() {
  const { t } = useTranslation();
  const { exerciseId } = editRoute.useParams();
  const exercise = useAdminExercise(exerciseId);

  if (exercise.isPending) {
    return (
      <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        <ScreenHeader title={t('admin.catalog.titleEdit')} />
        <Skeleton className="h-64 w-full rounded-xl" aria-hidden />
      </main>
    );
  }
  if (exercise.isError) {
    const missing = isApiError(exercise.error) && exercise.error.status === 404;
    return (
      <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        <ScreenHeader title={t('admin.catalog.titleEdit')} />
        {missing ? (
          <NotFoundState message={t('admin.errors.notFound')}>
            <Link to="/admin/exercises">{t('admin.catalog.title')}</Link>
          </NotFoundState>
        ) : (
          <ErrorState
            onRetry={() => {
              void exercise.refetch();
            }}
          />
        )}
      </main>
    );
  }

  return (
    <CatalogForm
      key={exercise.data.id}
      exerciseId={exercise.data.id}
      details={exercise.data}
    />
  );
}

export { CatalogEditPage, CatalogNewPage };
