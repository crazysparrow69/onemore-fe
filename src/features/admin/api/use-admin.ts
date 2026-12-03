import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { exercisesKeys } from '@/entities/exercise';
import { adminKeys } from '@/features/admin/api/admin.keys';
import {
  archiveCatalogExercise,
  blockUser,
  deleteUser,
  dismissReport,
  fetchActions,
  fetchCatalog,
  fetchCatalogExercise,
  fetchComments,
  fetchPost,
  fetchReports,
  fetchStats,
  fetchUser,
  fetchUserPosts,
  fetchUsers,
  restoreCatalogExercise,
  saveCatalogExercise,
  setContentHidden,
  unblockUser,
  type CatalogInput,
  type ContentKind,
} from '@/features/admin/api/admin.service';
import type {
  AdminUserFilter,
  CatalogStatus,
  ReportStatus,
} from '@/features/admin/model/admin.constants';
import { cursorPaging, offsetPaging } from '@/shared/api';

export function useAdminStats() {
  return useQuery({ queryKey: adminKeys.stats(), queryFn: () => fetchStats() });
}

export function useAdminReports(status: ReportStatus) {
  return useInfiniteQuery({
    queryKey: adminKeys.reports(status),
    queryFn: ({ pageParam }) => fetchReports(status, pageParam),
    ...cursorPaging,
  });
}

export function useAdminUsers(query: string, filter: AdminUserFilter) {
  return useInfiniteQuery({
    queryKey: adminKeys.users(query, filter),
    queryFn: ({ pageParam }) => fetchUsers(query, filter, pageParam),
    ...offsetPaging,
    placeholderData: keepPreviousData,
  });
}

export function useAdminUser(userId: string) {
  return useQuery({
    queryKey: adminKeys.user(userId),
    queryFn: () => fetchUser(userId),
  });
}

export function useAdminUserPosts(userId: string) {
  return useInfiniteQuery({
    queryKey: adminKeys.userPosts(userId),
    queryFn: ({ pageParam }) => fetchUserPosts(userId, pageParam),
    ...cursorPaging,
  });
}

export function useAdminPost(postId: string) {
  return useQuery({
    queryKey: adminKeys.post(postId),
    queryFn: () => fetchPost(postId),
  });
}

export function useAdminComments(postId: string) {
  return useQuery({
    queryKey: adminKeys.comments(postId),
    queryFn: () => fetchComments(postId),
  });
}

export function useAdminActions() {
  return useInfiniteQuery({
    queryKey: adminKeys.actions(),
    queryFn: ({ pageParam }) => fetchActions(pageParam),
    ...cursorPaging,
  });
}

export function useAdminCatalog(query: string, status: CatalogStatus) {
  return useInfiniteQuery({
    queryKey: adminKeys.catalog(query, status),
    queryFn: ({ pageParam }) => fetchCatalog(query, status, pageParam),
    ...offsetPaging,
    placeholderData: keepPreviousData,
  });
}

export function useAdminExercise(id: string, enabled = true) {
  return useQuery({
    queryKey: adminKeys.exercise(id),
    queryFn: () => fetchCatalogExercise(id),
    enabled,
  });
}

function useAdminMutation<Input, Result = void>(
  mutationFn: (input: Input) => Promise<Result>,
  { touchesCatalog = false }: { touchesCatalog?: boolean } = {},
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
      if (touchesCatalog) {
        void queryClient.invalidateQueries({ queryKey: exercisesKeys.all });
      }
    },
  });
}

export function useDismissReport() {
  return useAdminMutation((id: string) => dismissReport(id));
}

export function useSetContentHidden() {
  return useAdminMutation(
    (input: { kind: ContentKind; id: string; hidden: boolean }) =>
      setContentHidden(input.kind, input.id, input.hidden),
  );
}

export function useBlockUser() {
  return useAdminMutation((input: { userId: string; reason: string }) =>
    blockUser(input.userId, input.reason),
  );
}

export function useUnblockUser() {
  return useAdminMutation((userId: string) => unblockUser(userId));
}

export function useDeleteUser() {
  return useAdminMutation((userId: string) => deleteUser(userId));
}

export function useSaveCatalogExercise() {
  return useAdminMutation(
    (input: { id: string; body: CatalogInput }) =>
      saveCatalogExercise(input.id, input.body),
    { touchesCatalog: true },
  );
}

export function useSetCatalogArchived() {
  return useAdminMutation(
    (input: { id: string; archived: boolean }) =>
      input.archived
        ? archiveCatalogExercise(input.id)
        : restoreCatalogExercise(input.id),
    { touchesCatalog: true },
  );
}
