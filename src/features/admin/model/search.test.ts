import { describe, expect, it } from 'vitest';
import {
  validateCatalogSearch,
  validateReportsSearch,
  validateUsersSearch,
} from '@/features/admin/model/search';

describe('admin search', () => {
  it('keeps only known values and drops the defaults', () => {
    expect(validateUsersSearch({ q: 'ada', filter: 'blocked' })).toEqual({
      q: 'ada',
      filter: 'blocked',
    });
    expect(validateUsersSearch({ q: '', filter: 'all' })).toEqual({});
    expect(validateUsersSearch({ q: 5, filter: 'nobody' })).toEqual({});
    expect(validateReportsSearch({ status: 'resolved' })).toEqual({
      status: 'resolved',
    });
    expect(validateReportsSearch({ status: 'open' })).toEqual({});
    expect(validateCatalogSearch({ q: 'press', status: 'archived' })).toEqual({
      q: 'press',
      status: 'archived',
    });
    expect(validateCatalogSearch({ status: 'active' })).toEqual({});
  });
});
