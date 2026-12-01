import { describe, expect, it } from 'vitest';
import { relativeTime } from '@/entities/post/model/relative-time';

const NOW = Date.parse('2026-12-01T12:00:00.000Z');

describe('relativeTime', () => {
  it.each([
    ['2026-12-01T11:59:30.000Z', { unit: 'now' }],
    ['2026-12-01T12:00:30.000Z', { unit: 'now' }],
    ['2026-12-01T11:15:00.000Z', { unit: 'minutes', count: 45 }],
    ['2026-12-01T01:00:00.000Z', { unit: 'hours', count: 11 }],
    ['2026-11-30T11:00:00.000Z', { unit: 'days', count: 1 }],
    ['2026-11-17T12:00:00.000Z', { unit: 'weeks', count: 2 }],
    ['2026-09-01T12:00:00.000Z', { unit: 'date' }],
  ])('%s', (iso, expected) => {
    expect(relativeTime(iso, NOW)).toEqual(expected);
  });
});
