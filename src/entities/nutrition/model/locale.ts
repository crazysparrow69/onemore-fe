export const CATALOG_LOCALES = ['uk', 'en'] as const;
export type CatalogLocale = (typeof CATALOG_LOCALES)[number];

export function catalogLocale(language: string): CatalogLocale {
  return language.toLowerCase().startsWith('uk') ? 'uk' : 'en';
}
