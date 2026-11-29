import { describe, expect, it } from 'vitest';
import { scrubBreadcrumb, withoutQuery } from '@/app/monitoring/privacy';

describe('scrubBreadcrumb', () => {
  it('drops attribute values from UI breadcrumbs', () => {
    expect(
      scrubBreadcrumb({
        category: 'ui.click',
        message:
          'li.row > button.w-full[aria-label="82.4 kg, 1 "Dec""][type="button"] > span',
      }),
    ).toEqual({
      category: 'ui.click',
      message: 'li.row > button.w-full[aria-label][type] > span',
    });
  });

  it('keeps other breadcrumbs as they are', () => {
    const breadcrumb = {
      category: 'navigation',
      data: { from: '/', to: '/nutrition' },
    };
    expect(scrubBreadcrumb(breadcrumb)).toBe(breadcrumb);
  });
});

describe('withoutQuery', () => {
  it('removes the query and the fragment', () => {
    expect(withoutQuery('/api/nutrition/suggestions?q=oat&limit=8')).toBe(
      '/api/nutrition/suggestions',
    );
    expect(withoutQuery('https://app.test/nutrition#top')).toBe(
      'https://app.test/nutrition',
    );
    expect(withoutQuery('/api/me')).toBe('/api/me');
  });
});
