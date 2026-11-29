import {
  addIntegration,
  init,
  reactErrorHandler,
  tanstackRouterBrowserTracingIntegration,
} from '@sentry/react';
import type { QueryClient } from '@tanstack/react-query';
import type { RootOptions } from 'react-dom/client';
import { scrubBreadcrumb } from '@/app/monitoring/privacy';
import { isReportable } from '@/app/monitoring/reportable';
import { trackUser } from '@/app/monitoring/track-user';
import type { AppRouter } from '@/app/router';
import { sentryDsn, sentryEnvironment } from '@/shared/lib/client-env';

export function initMonitoring(
  router: AppRouter,
  queryClient: QueryClient,
): RootOptions {
  const dsn = sentryDsn();
  if (!dsn) {
    return {};
  }

  init({
    dsn,
    environment: sentryEnvironment(),
    integrations: [tanstackRouterBrowserTracingIntegration(router)],
    tracesSampleRate: 1,
    tracePropagationTargets: [],
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    beforeBreadcrumb: scrubBreadcrumb,
    beforeSend: (event, hint) =>
      isReportable(hint.originalException) ? event : null,
  });
  trackUser(queryClient);
  void import('@/app/monitoring/replay')
    .then(({ replay }) => {
      addIntegration(replay());
    })
    .catch(() => undefined);

  const onError = reactErrorHandler();
  return {
    onCaughtError: onError,
    onUncaughtError: onError,
    onRecoverableError: onError,
  };
}
