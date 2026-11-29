import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import {
  deleteEntry,
  deleteSuggestion,
  fetchDay,
  fetchDaySummaries,
  saveEntry,
  searchSuggestions,
} from '@/entities/nutrition/api/diary.service';
import { nutritionKeys } from '@/entities/nutrition/api/nutrition.keys';
import { withEntry, withoutEntry } from '@/entities/nutrition/model/day-totals';
import {
  historyWindow,
  olderWindowEnd,
} from '@/entities/nutrition/model/history';
import type {
  Day,
  FoodEntry,
  FoodEntryInput,
} from '@/entities/nutrition/model/diary';

const SUGGESTIONS_STALE_MS = 60_000;

export interface EntryWrite {
  id: string;
  input: FoodEntryInput;
}

interface DayContext {
  previous: Day | undefined;
}

async function changeDay(
  queryClient: QueryClient,
  date: string,
  change: (day: Day) => Day,
): Promise<DayContext> {
  const queryKey = nutritionKeys.day(date);
  await queryClient.cancelQueries({ queryKey });
  const previous = queryClient.getQueryData<Day>(queryKey);
  if (previous) {
    queryClient.setQueryData(queryKey, change(previous));
  }
  return { previous };
}

function restoreDay(
  queryClient: QueryClient,
  date: string,
  context: DayContext | undefined,
): void {
  if (context?.previous) {
    queryClient.setQueryData(nutritionKeys.day(date), context.previous);
  }
}

function pendingEntry({ id, input }: EntryWrite, day: Day): FoodEntry {
  const existing = day.entries.find((entry) => entry.id === id);
  return {
    id,
    ...input,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
}

function invalidateDay(queryClient: QueryClient, date: string): void {
  void queryClient.invalidateQueries({ queryKey: nutritionKeys.day(date) });
  void queryClient.invalidateQueries({ queryKey: nutritionKeys.histories() });
}

export function useDayHistory(today: string, since: string) {
  return useInfiniteQuery({
    queryKey: nutritionKeys.history(today),
    queryFn: async ({ pageParam }) => {
      const window = historyWindow(pageParam);
      const days = await fetchDaySummaries(window.from, window.to);
      return { window, days };
    },
    initialPageParam: today,
    getNextPageParam: (page) => olderWindowEnd(page.window, since),
    select: (data) =>
      data.pages.flatMap((page) =>
        page.days.toSorted((a, b) => b.date.localeCompare(a.date)),
      ),
  });
}

export function useDay(date: string) {
  return useQuery({
    queryKey: nutritionKeys.day(date),
    queryFn: () => fetchDay(date),
  });
}

export function useSuggestions(query: string) {
  return useQuery({
    queryKey: nutritionKeys.suggestionSearch(query),
    queryFn: () => searchSuggestions(query),
    placeholderData: keepPreviousData,
    staleTime: SUGGESTIONS_STALE_MS,
  });
}

export function useSaveEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: EntryWrite) => saveEntry(id, input),
    onMutate: (write) =>
      changeDay(queryClient, write.input.localDate, (day) =>
        withEntry(day, pendingEntry(write, day)),
      ),
    onError: (_error, { input }, context) => {
      restoreDay(queryClient, input.localDate, context);
    },
    onSettled: (_entry, _error, { input }) => {
      invalidateDay(queryClient, input.localDate);
      void queryClient.invalidateQueries({
        queryKey: nutritionKeys.suggestions(),
      });
    },
  });
}

export function useDeleteEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; date: string }) => deleteEntry(id),
    onMutate: ({ id, date }) =>
      changeDay(queryClient, date, (day) => withoutEntry(day, id)),
    onError: (_error, { date }, context) => {
      restoreDay(queryClient, date, context);
    },
    onSettled: (_result, _error, { date }) => {
      invalidateDay(queryClient, date);
    },
  });
}

export function useDeleteSuggestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSuggestion(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: nutritionKeys.suggestions(),
      });
    },
  });
}
