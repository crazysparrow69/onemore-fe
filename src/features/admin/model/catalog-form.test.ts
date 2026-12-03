import { describe, expect, it } from 'vitest';
import {
  catalogFormSchema,
  emptyCatalogValues,
  splitAliases,
  toCatalogInput,
  togglePrimary,
  type CatalogFormValues,
} from '@/features/admin/model/catalog-form';

const muscles = [
  { id: 'chest', primaryOnly: false },
  { id: 'triceps', primaryOnly: false },
  { id: 'shoulders', primaryOnly: false },
  { id: 'lats', primaryOnly: false },
  { id: 'cardio', primaryOnly: true },
];

const valid: CatalogFormValues = {
  ...emptyCatalogValues(),
  type: 'weight_reps',
  primary: ['chest'],
  uk: {
    name: 'Жим лежачи',
    aliases: 'жим, жим штанги, жим',
    steps: 'Один\n\n Два ',
  },
  en: { name: 'Bench press', aliases: '', steps: '' },
};

describe('catalog form', () => {
  it('needs both translated names', () => {
    expect(catalogFormSchema.safeParse(valid).success).toBe(true);
    expect(
      catalogFormSchema.safeParse({ ...valid, en: { ...valid.en, name: ' ' } })
        .success,
    ).toBe(false);
    expect(
      catalogFormSchema.safeParse({ ...valid, uk: { ...valid.uk, name: 'Ж' } })
        .success,
    ).toBe(false);
  });

  it('needs a type and one to three primary muscles', () => {
    expect(catalogFormSchema.safeParse({ ...valid, type: '' }).success).toBe(
      false,
    );
    expect(catalogFormSchema.safeParse({ ...valid, primary: [] }).success).toBe(
      false,
    );
    expect(
      catalogFormSchema.safeParse({
        ...valid,
        primary: ['a', 'b', 'c', 'd'],
      }).success,
    ).toBe(false);
  });

  it('rejects too many aliases and too many steps', () => {
    const aliases = Array.from(
      { length: 11 },
      (_, index) => `a${String(index)}`,
    );
    expect(
      catalogFormSchema.safeParse({
        ...valid,
        en: { ...valid.en, aliases: aliases.join(',') },
      }).success,
    ).toBe(false);
    const steps = Array.from({ length: 21 }, (_, index) => `s${String(index)}`);
    expect(
      catalogFormSchema.safeParse({
        ...valid,
        uk: { ...valid.uk, steps: steps.join('\n') },
      }).success,
    ).toBe(false);
  });

  it('turns the form into the request body', () => {
    expect(toCatalogInput(valid)).toEqual({
      type: 'weight_reps',
      primaryMuscles: ['chest'],
      secondaryMuscles: [],
      equipment: 'none',
      category: null,
      force: null,
      mechanic: null,
      level: null,
      photoId: null,
      translations: {
        en: { name: 'Bench press', instructions: [], aliases: [] },
        uk: {
          name: 'Жим лежачи',
          instructions: ['Один', 'Два'],
          aliases: ['жим', 'жим штанги'],
        },
      },
    });
  });

  it('splits aliases by comma or new line without repeats', () => {
    expect(splitAliases('a, b\nc,, a')).toEqual(['a', 'b', 'c']);
  });

  it('keeps at most three primary muscles', () => {
    let current: string[] = [];
    for (const id of ['chest', 'triceps', 'shoulders', 'lats']) {
      const muscle = muscles.find((item) => item.id === id);
      if (muscle) {
        current = togglePrimary(current, muscle, muscles);
      }
    }
    expect(current).toEqual(['chest', 'triceps', 'shoulders']);
  });

  it('lets a muscle group stand alone', () => {
    const cardio = muscles[4];
    const chest = muscles[0];
    if (!cardio || !chest) {
      throw new Error('fixture');
    }
    expect(togglePrimary(['chest', 'triceps'], cardio, muscles)).toEqual([
      'cardio',
    ]);
    expect(togglePrimary(['cardio'], chest, muscles)).toEqual(['chest']);
    expect(togglePrimary(['chest'], chest, muscles)).toEqual([]);
  });
});
