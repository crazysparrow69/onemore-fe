import { MediaUploadError } from '@/entities/media';
import { isAuthFailure } from '@/entities/user';
import { isApiError } from '@/shared/api';

export function isReportable(error: unknown): boolean {
  if (isApiError(error)) {
    return error.code === 'INVALID_RESPONSE';
  }
  if (error instanceof MediaUploadError) {
    return error.failure === 'failed';
  }
  return !isAuthFailure(error);
}
