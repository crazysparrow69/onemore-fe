import { describe, expect, it } from 'vitest';
import { isReportable } from '@/app/monitoring/reportable';
import { MediaUploadError } from '@/entities/media/model/media-error';
import { AuthError } from '@/entities/user/api/auth-error';
import { ApiError } from '@/shared/api/error';

describe('isReportable', () => {
  it('reports bugs of the app itself', () => {
    expect(isReportable(new TypeError('x is undefined'))).toBe(true);
    expect(isReportable('rejected with a string')).toBe(true);
  });

  it('reports a response that breaks the contract', () => {
    expect(
      isReportable(new ApiError(500, 'INVALID_RESPONSE', 'Request failed')),
    ).toBe(true);
  });

  it.each([
    new ApiError(0, 'NETWORK_ERROR', 'Network error'),
    new ApiError(404, 'USER_NOT_FOUND', 'x'),
    new ApiError(409, 'CONFLICT', 'x'),
    new ApiError(500, 'INTERNAL_ERROR', 'x'),
    new ApiError(502, 'HTTP_ERROR', 'Request failed'),
  ])('skips API errors the UI already handles (%s)', (error) => {
    expect(isReportable(error)).toBe(false);
  });

  it('skips auth failures', () => {
    expect(isReportable(new AuthError('invalidCredentials'))).toBe(false);
    expect(isReportable(new AuthError('generic'))).toBe(false);
  });

  it('reports only failed uploads', () => {
    expect(isReportable(new MediaUploadError('failed'))).toBe(true);
    expect(isReportable(new MediaUploadError('aborted'))).toBe(false);
    expect(isReportable(new MediaUploadError('unsupported'))).toBe(false);
  });
});
