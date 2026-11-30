import { useToday } from '@/entities/user';

export function useDayDate(requested: string | undefined): {
  date: string;
  today: string;
} {
  const today = useToday()();
  const date =
    requested !== undefined && requested <= today ? requested : today;
  return { date, today };
}
