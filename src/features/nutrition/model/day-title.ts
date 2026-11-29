import type { TFunction } from 'i18next';
import { dateLabel } from '@/entities/training/model/display';
import { shiftLocalDate } from '@/shared/lib/local-date';

export function dayTitle(
  t: TFunction,
  date: string,
  today: string,
  language: string,
): string {
  if (date === today) {
    return t('nutrition.today');
  }
  if (date === shiftLocalDate(today, -1)) {
    return t('nutrition.yesterday');
  }
  return dateLabel(date, language);
}
