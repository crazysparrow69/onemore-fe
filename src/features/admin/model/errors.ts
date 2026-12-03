import { apiErrorKey } from '@/shared/api';

export type AdminErrorKey =
  | 'admin.errors.selfAction'
  | 'admin.errors.targetIsAdmin'
  | 'admin.errors.typeLocked'
  | 'admin.errors.deletionFailed'
  | 'admin.errors.notFound'
  | 'errors.generic.description';

export function adminErrorKey(error: unknown): AdminErrorKey {
  return apiErrorKey<AdminErrorKey>(
    error,
    {
      ADMIN_SELF_ACTION: 'admin.errors.selfAction',
      ADMIN_TARGET_IS_ADMIN: 'admin.errors.targetIsAdmin',
      EXERCISE_TYPE_LOCKED: 'admin.errors.typeLocked',
      ACCOUNT_DELETION_FAILED: 'admin.errors.deletionFailed',
      USER_NOT_FOUND: 'admin.errors.notFound',
      POST_NOT_FOUND: 'admin.errors.notFound',
      COMMENT_NOT_FOUND: 'admin.errors.notFound',
      EXERCISE_NOT_FOUND: 'admin.errors.notFound',
      REPORT_NOT_FOUND: 'admin.errors.notFound',
    },
    'errors.generic.description',
  );
}
