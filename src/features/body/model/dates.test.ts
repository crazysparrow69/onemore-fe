import { describe, expect, it } from 'vitest';
import { ageOn } from '@/features/body/model/dates';

describe('ageOn', () => {
  it('counts whole years', () => {
    expect(ageOn('1990-05-17', '2026-05-16')).toBe(35);
    expect(ageOn('1990-05-17', '2026-05-17')).toBe(36);
    expect(ageOn('1990-05-17', '2026-12-31')).toBe(36);
  });
});
