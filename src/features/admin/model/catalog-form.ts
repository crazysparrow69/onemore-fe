import { z } from 'zod';
import type {
  CatalogDetails,
  CatalogInput,
  CatalogTranslation,
  CatalogTranslationInput,
} from '@/features/admin/api/admin.service';
import {
  MAX_ALIAS_LENGTH,
  MAX_ALIASES,
  MAX_INSTRUCTION_STEPS,
  MAX_NAME_LENGTH,
  MAX_PRIMARY_MUSCLES,
  MAX_STEP_LENGTH,
  MIN_NAME_LENGTH,
} from '@/features/admin/model/admin.constants';

export const CATALOG_LOCALES = ['uk', 'en'] as const;
export type CatalogLocale = (typeof CATALOG_LOCALES)[number];

export function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function splitAliases(text: string): string[] {
  return [
    ...new Set(
      text
        .split(/[,\n]/)
        .map((alias) => alias.trim())
        .filter((alias) => alias.length > 0),
    ),
  ];
}

const translationFormSchema = z.object({
  name: z
    .string()
    .refine(
      (value) =>
        value.trim().length >= MIN_NAME_LENGTH &&
        value.trim().length <= MAX_NAME_LENGTH,
    ),
  aliases: z.string().refine((value) => {
    const aliases = splitAliases(value);
    return (
      aliases.length <= MAX_ALIASES &&
      aliases.every((alias) => alias.length <= MAX_ALIAS_LENGTH)
    );
  }),
  steps: z.string().refine((value) => {
    const steps = splitLines(value);
    return (
      steps.length <= MAX_INSTRUCTION_STEPS &&
      steps.every((step) => step.length <= MAX_STEP_LENGTH)
    );
  }),
});

export const catalogFormSchema = z.object({
  type: z.string().min(1),
  primary: z.array(z.string()).min(1).max(MAX_PRIMARY_MUSCLES),
  secondary: z.array(z.string()),
  equipment: z.string().min(1),
  category: z.string(),
  force: z.string(),
  mechanic: z.string(),
  level: z.string(),
  photoId: z.string().nullable(),
  en: translationFormSchema,
  uk: translationFormSchema,
});

export type CatalogFormValues = z.infer<typeof catalogFormSchema>;
export type TranslationFormValues = z.infer<typeof translationFormSchema>;

function emptyTranslation(): TranslationFormValues {
  return { name: '', aliases: '', steps: '' };
}

export function emptyCatalogValues(): CatalogFormValues {
  return {
    type: '',
    primary: [],
    secondary: [],
    equipment: 'none',
    category: '',
    force: '',
    mechanic: '',
    level: '',
    photoId: null,
    en: emptyTranslation(),
    uk: emptyTranslation(),
  };
}

function translationValues(
  translation: CatalogTranslation | null,
): TranslationFormValues {
  return translation
    ? {
        name: translation.name,
        aliases: translation.aliases.join(', '),
        steps: translation.instructions.join('\n'),
      }
    : emptyTranslation();
}

export function catalogValuesOf(details: CatalogDetails): CatalogFormValues {
  return {
    type: details.type,
    primary: details.primaryMuscles,
    secondary: details.secondaryMuscles,
    equipment: details.equipment,
    category: details.category ?? '',
    force: details.force ?? '',
    mechanic: details.mechanic ?? '',
    level: details.level ?? '',
    photoId: details.photoId,
    en: translationValues(details.translations.en),
    uk: translationValues(details.translations.uk),
  };
}

function translationInput(
  values: TranslationFormValues,
): CatalogTranslationInput {
  return {
    name: values.name.trim(),
    instructions: splitLines(values.steps),
    aliases: splitAliases(values.aliases),
  };
}

function nullIfEmpty(value: string): string | null {
  return value === '' ? null : value;
}

export function toCatalogInput(values: CatalogFormValues): CatalogInput {
  return {
    type: values.type,
    primaryMuscles: values.primary,
    secondaryMuscles: values.secondary,
    equipment: values.equipment,
    category: nullIfEmpty(values.category),
    force: nullIfEmpty(values.force),
    mechanic: nullIfEmpty(values.mechanic),
    level: nullIfEmpty(values.level),
    photoId: values.photoId,
    translations: {
      en: translationInput(values.en),
      uk: translationInput(values.uk),
    },
  };
}

export interface MuscleChoice {
  id: string;
  primaryOnly: boolean;
}

export function togglePrimary(
  current: readonly string[],
  muscle: MuscleChoice,
  all: readonly MuscleChoice[],
): string[] {
  if (current.includes(muscle.id)) {
    return current.filter((id) => id !== muscle.id);
  }
  const exclusive = new Set(
    all.filter((item) => item.primaryOnly).map((item) => item.id),
  );
  if (muscle.primaryOnly) {
    return [muscle.id];
  }
  const kept = current.filter((id) => !exclusive.has(id));
  return kept.length >= MAX_PRIMARY_MUSCLES ? kept : [...kept, muscle.id];
}

export function toggleItem(current: readonly string[], id: string): string[] {
  return current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id];
}

export function localesWithErrors(
  errors: Partial<Record<CatalogLocale, unknown>>,
): CatalogLocale[] {
  return CATALOG_LOCALES.filter((locale) => Boolean(errors[locale]));
}
