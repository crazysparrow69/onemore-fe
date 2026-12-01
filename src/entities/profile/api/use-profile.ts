import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { profileKeys } from '@/entities/profile/api/profile.keys';
import {
  answerFollowRequest,
  fetchProfile,
  fetchUserList,
  removeFollower,
  searchUsers,
  sendReport,
  type ReportInput,
  setBlocked,
  setFollowing,
  type UserListSource,
} from '@/entities/profile/api/profile.service';
import { cursorPaging } from '@/shared/api';
import { SOCIAL_KEY } from '@/shared/lib';

export function useProfile(nickname: string) {
  return useQuery({
    queryKey: profileKeys.profile(nickname),
    queryFn: () => fetchProfile(nickname),
  });
}

export function useUserSearch(query: string) {
  return useInfiniteQuery({
    queryKey: profileKeys.search(query),
    queryFn: ({ pageParam }) => searchUsers(query, pageParam),
    ...cursorPaging,
    enabled: query.length > 0,
  });
}

export function useUserList(source: UserListSource) {
  return useInfiniteQuery({
    queryKey: profileKeys.list(source),
    queryFn: ({ pageParam }) => fetchUserList(source, pageParam),
    ...cursorPaging,
  });
}

function useSocialMutation<Input>(mutationFn: (input: Input) => Promise<void>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SOCIAL_KEY }),
  });
}

export function useFollow() {
  return useSocialMutation((input: { userId: string; follow: boolean }) =>
    setFollowing(input.userId, input.follow),
  );
}

export function useBlock() {
  return useSocialMutation((input: { userId: string; blocked: boolean }) =>
    setBlocked(input.userId, input.blocked),
  );
}

export function useAnswerFollowRequest() {
  return useSocialMutation((input: { userId: string; accept: boolean }) =>
    answerFollowRequest(input.userId, input.accept),
  );
}

export function useRemoveFollower() {
  return useSocialMutation((userId: string) => removeFollower(userId));
}

export function useReport() {
  return useMutation({ mutationFn: (input: ReportInput) => sendReport(input) });
}
