import { describe, expect, it } from 'vitest';
import {
  historyWindow,
  olderWindowEnd,
} from '@/entities/nutrition/model/history';

describe('day history windows', () => {
  it('covers 31 days up to the given date', () => {
    expect(historyWindow('2026-11-29')).toEqual({
      from: '2026-10-30',
      to: '2026-11-29',
    });
  });

  it('continues before the window until the account start', () => {
    const window = historyWindow('2026-11-29');

    expect(olderWindowEnd(window, '2026-09-01')).toBe('2026-10-29');
    expect(olderWindowEnd(window, '2026-10-30')).toBeUndefined();
    expect(olderWindowEnd(window, '2026-11-20')).toBeUndefined();
  });
});
