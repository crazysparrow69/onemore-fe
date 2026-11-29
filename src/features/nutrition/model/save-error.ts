import type { TFunction } from 'i18next';
import { hasErrorCode } from '@/shared/api/error';

export function saveErrorMessage(t: TFunction, error: unknown): string {
  return hasErrorCode(error, 'FOOD_ENTRY_LIMIT_REACHED')
    ? t('nutrition.form.limitReached')
    : t('errors.generic.description');
}
