import { useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { useToday } from '@/entities/user/api/use-today';
import { diarySearch } from '@/features/nutrition/model/search';

export function useDiaryReturn(date: string): () => void {
  const navigate = useNavigate();
  const today = useToday();

  return useCallback(() => {
    void navigate({ to: '/nutrition', search: diarySearch(date, today()) });
  }, [navigate, date, today]);
}
