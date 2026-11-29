import { replayIntegration } from '@sentry/react';
import { withoutQuery } from '@/app/monitoring/privacy';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function replay() {
  return replayIntegration({
    maskAllText: true,
    maskAllInputs: true,
    blockAllMedia: true,
    beforeAddRecordingEvent: (event) => {
      const { data } = event;
      if (
        isRecord(data) &&
        data.tag === 'performanceSpan' &&
        isRecord(data.payload) &&
        typeof data.payload.description === 'string'
      ) {
        data.payload.description = withoutQuery(data.payload.description);
      }
      return event;
    },
  });
}
