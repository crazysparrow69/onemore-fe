import { describe, expect, it } from 'vitest';
import {
  caloriesTone,
  limitTone,
  proteinTone,
} from '@/features/nutrition/model/intake-tone';

describe('caloriesTone', () => {
  it.each([
    [1614, 'progress'],
    [1615, 'done'],
    [1700, 'done'],
    [1701, 'warning'],
    [1785, 'warning'],
    [1786, 'danger'],
  ])('rates %i of 1700 kcal as %s', (eaten, tone) => {
    expect(caloriesTone(eaten, 1700, 'lose')).toBe(tone);
  });

  it('uses the strict limit while the goal is unknown', () => {
    expect(caloriesTone(1786, 1700, undefined)).toBe('danger');
  });

  it.each([
    [2849, 'progress'],
    [2850, 'done'],
    [3300, 'done'],
    [3301, 'warning'],
  ])('rates %i of 3000 kcal on a gain goal as %s', (eaten, tone) => {
    expect(caloriesTone(eaten, 3000, 'gain')).toBe(tone);
  });
});

describe('macro tones', () => {
  it('treats any protein from the target up as done', () => {
    expect(proteinTone(109.9, 110)).toBe('progress');
    expect(proteinTone(110, 110)).toBe('done');
    expect(proteinTone(180, 110)).toBe('done');
  });

  it('warns about fat or carbs only above 110 percent', () => {
    expect(limitTone(60.5, 55)).toBe('progress');
    expect(limitTone(60.6, 55)).toBe('warning');
  });
});
