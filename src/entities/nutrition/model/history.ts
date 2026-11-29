import { shiftLocalDate } from '@/shared/lib/local-date';

export const HISTORY_WINDOW_DAYS = 31;

export interface HistoryWindow {
  from: string;
  to: string;
}

export function historyWindow(to: string): HistoryWindow {
  return { from: shiftLocalDate(to, 1 - HISTORY_WINDOW_DAYS), to };
}

export function olderWindowEnd(
  window: HistoryWindow,
  since: string,
): string | undefined {
  return window.from > since ? shiftLocalDate(window.from, -1) : undefined;
}
