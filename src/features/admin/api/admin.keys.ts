import type {
  AdminUserFilter,
  CatalogStatus,
  ReportStatus,
} from '@/features/admin/model/admin.constants';

export const adminKeys = {
  all: ['admin'] as const,
  stats: () => [...adminKeys.all, 'stats'] as const,
  reports: (status: ReportStatus) =>
    [...adminKeys.all, 'reports', status] as const,
  users: (query: string, filter: AdminUserFilter) =>
    [...adminKeys.all, 'users', query, filter] as const,
  user: (userId: string) => [...adminKeys.all, 'user', userId] as const,
  userPosts: (userId: string) =>
    [...adminKeys.all, 'user-posts', userId] as const,
  post: (postId: string) => [...adminKeys.all, 'post', postId] as const,
  comments: (postId: string) => [...adminKeys.all, 'comments', postId] as const,
  catalog: (query: string, status: CatalogStatus) =>
    [...adminKeys.all, 'catalog', query, status] as const,
  exercise: (id: string) => [...adminKeys.all, 'exercise', id] as const,
  actions: () => [...adminKeys.all, 'actions'] as const,
};
