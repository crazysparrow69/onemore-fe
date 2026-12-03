export const ADMIN_USER_FILTERS = ['all', 'blocked', 'admins'] as const;
export type AdminUserFilter = (typeof ADMIN_USER_FILTERS)[number];

export const REPORT_STATUSES = ['open', 'resolved'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const CATALOG_STATUSES = ['active', 'archived'] as const;
export type CatalogStatus = (typeof CATALOG_STATUSES)[number];

export const REPORT_RESOLUTIONS = [
  'dismissed',
  'content_hidden',
  'user_blocked',
  'user_deleted',
] as const;

export const ADMIN_ACTIONS = [
  'user_block',
  'user_unblock',
  'user_delete',
  'role_change',
  'post_hide',
  'post_unhide',
  'comment_hide',
  'comment_unhide',
  'report_dismiss',
  'exercise_create',
  'exercise_update',
  'exercise_archive',
  'exercise_restore',
] as const;

export const ADMIN_TARGETS = [
  'user',
  'post',
  'comment',
  'exercise',
  'report',
] as const;

export const REPORT_REASONS = [
  'spam',
  'abuse',
  'inappropriate',
  'other',
] as const;

export const MAX_BLOCK_REASON = 500;
export const MAX_SEARCH_LENGTH = 80;
export const SEARCH_DELAY_MS = 300;
export const MAX_PRIMARY_MUSCLES = 3;
export const MAX_ALIASES = 10;
export const MAX_ALIAS_LENGTH = 80;
export const MAX_INSTRUCTION_STEPS = 20;
export const MAX_STEP_LENGTH = 500;
export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 80;
export const DELETE_USER_TIMEOUT_MS = 60_000;
export const POST_PREVIEW_PHOTOS = 4;
