import { useTranslation } from 'react-i18next';
import {
  catalogLocale,
  type CatalogLocale,
} from '@/entities/nutrition/model/locale';

export function useCatalogLocale(): CatalogLocale {
  const { i18n } = useTranslation();
  return catalogLocale(i18n.language);
}
