import { MediaUploadError } from '@/entities/media/model/media-error';
import { isAuthFailure } from '@/entities/user/api/auth-error';
import { isApiError } from '@/shared/api/error';

export function isReportable(error: unknown): boolean {
  if (isApiError(error)) {
    return error.code === 'INVALID_RESPONSE';
  }
  if (error instanceof MediaUploadError) {
    return error.failure === 'failed';
  }
  return !isAuthFailure(error);
}
