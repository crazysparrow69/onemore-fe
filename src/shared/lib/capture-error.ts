import { captureException } from '@sentry/react';

export function captureError(error: unknown): void {
  captureException(error);
}
