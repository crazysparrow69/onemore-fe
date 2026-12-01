const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;
const OLDEST_RELATIVE_WEEKS = 4;

export type RelativeTime =
  | { unit: 'now' }
  | { unit: 'date' }
  | { unit: 'minutes' | 'hours' | 'days' | 'weeks'; count: number };

export function relativeTime(iso: string, now: number): RelativeTime {
  const age = now - new Date(iso).getTime();
  if (age < MINUTE_MS) {
    return { unit: 'now' };
  }
  if (age < HOUR_MS) {
    return { unit: 'minutes', count: Math.floor(age / MINUTE_MS) };
  }
  if (age < DAY_MS) {
    return { unit: 'hours', count: Math.floor(age / HOUR_MS) };
  }
  if (age < WEEK_MS) {
    return { unit: 'days', count: Math.floor(age / DAY_MS) };
  }
  const weeks = Math.floor(age / WEEK_MS);
  return weeks <= OLDEST_RELATIVE_WEEKS
    ? { unit: 'weeks', count: weeks }
    : { unit: 'date' };
}
