import { describe, expect, it } from 'vitest';
import { socialErrorKey } from '@/entities/profile/model/social-error';
import { ApiError } from '@/shared/api';

describe('socialErrorKey', () => {
  it('explains that the account is blocked in the social part', () => {
    expect(
      socialErrorKey(new ApiError(403, 'ACCOUNT_BLOCKED', 'internal')),
    ).toBe('social.errors.accountBlocked');
  });

  it('keeps the existing messages and the generic fallback', () => {
    expect(
      socialErrorKey(new ApiError(409, 'NICKNAME_REQUIRED', 'internal')),
    ).toBe('social.errors.nicknameRequired');
    expect(socialErrorKey(new Error('boom'))).toBe(
      'errors.generic.description',
    );
  });
});
