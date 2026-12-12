import type { TFunction } from 'i18next';
import { apiErrorKey } from '@/shared/api';

type SaveErrorKey =
  | 'nutrition.form.limitReached'
  | 'nutrition.form.tooLarge'
  | 'nutrition.food.nameTaken'
  | 'errors.generic.description';

const ERROR_KEYS: Readonly<Record<string, SaveErrorKey>> = {
  FOOD_ENTRY_LIMIT_REACHED: 'nutrition.form.limitReached',
  FOOD_NAME_TAKEN: 'nutrition.food.nameTaken',
  FOOD_PORTION_TOO_LARGE: 'nutrition.form.tooLarge',
};

export function saveErrorMessage(t: TFunction, error: unknown): string {
  return t(apiErrorKey(error, ERROR_KEYS, 'errors.generic.description'));
}
