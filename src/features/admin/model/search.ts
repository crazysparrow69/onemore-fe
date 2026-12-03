import {
  ADMIN_USER_FILTERS,
  CATALOG_STATUSES,
  REPORT_STATUSES,
  type AdminUserFilter,
  type CatalogStatus,
  type ReportStatus,
} from '@/features/admin/model/admin.constants';

export interface ReportsSearch {
  status?: ReportStatus;
}

export interface UsersSearch {
  q?: string;
  filter?: AdminUserFilter;
}

export interface CatalogSearch {
  q?: string;
  status?: CatalogStatus;
}

function pick<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  return allowed.find((item) => item === value);
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

export function validateReportsSearch(
  search: Record<string, unknown>,
): ReportsSearch {
  const status = pick(search.status, REPORT_STATUSES);
  return status && status !== 'open' ? { status } : {};
}

export function validateUsersSearch(
  search: Record<string, unknown>,
): UsersSearch {
  const q = text(search.q);
  const filter = pick(search.filter, ADMIN_USER_FILTERS);
  return {
    ...(q ? { q } : {}),
    ...(filter && filter !== 'all' ? { filter } : {}),
  };
}

export function validateCatalogSearch(
  search: Record<string, unknown>,
): CatalogSearch {
  const q = text(search.q);
  const status = pick(search.status, CATALOG_STATUSES);
  return {
    ...(q ? { q } : {}),
    ...(status && status !== 'active' ? { status } : {}),
  };
}
