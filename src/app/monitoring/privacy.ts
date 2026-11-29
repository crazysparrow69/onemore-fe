import type { Breadcrumb } from '@sentry/react';

const ATTRIBUTE_VALUE = /\[([\w-]+)="[\s\S]*?"\](?=\[| > |$)/g;

export function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  const { category, message } = breadcrumb;
  if (!category?.startsWith('ui.') || message === undefined) {
    return breadcrumb;
  }
  return { ...breadcrumb, message: message.replace(ATTRIBUTE_VALUE, '[$1]') };
}

export function withoutQuery(url: string): string {
  return url.replace(/[?#][\s\S]*$/, '');
}
