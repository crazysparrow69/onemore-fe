import { describe, expect, it } from 'vitest';
import { validateEmailSearch } from '@/features/auth/model/search';

describe('validateEmailSearch', () => {
  it('keeps a trimmed address', () => {
    expect(validateEmailSearch({ email: ' a@b.co ' })).toEqual({
      email: 'a@b.co',
    });
  });

  it.each([[undefined], [''], ['   '], [42], [null], ['a'.repeat(321)]])(
    'drops %j',
    (email) => {
      expect(validateEmailSearch({ email })).toEqual({ email: undefined });
    },
  );
});
