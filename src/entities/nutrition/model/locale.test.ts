import { describe, expect, it } from 'vitest';
import { catalogLocale } from '@/entities/nutrition/model/locale';

describe('catalogLocale', () => {
  it('maps Ukrainian to uk', () => {
    expect(catalogLocale('uk')).toBe('uk');
    expect(catalogLocale('uk-UA')).toBe('uk');
  });

  it('falls back to en', () => {
    expect(catalogLocale('en')).toBe('en');
    expect(catalogLocale('de')).toBe('en');
    expect(catalogLocale('')).toBe('en');
  });
});
