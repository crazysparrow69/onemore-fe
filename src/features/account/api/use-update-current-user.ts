import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys, patchCurrentUser, type UserPatch } from '@/entities/user';

export function useUpdateCurrentUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patch: UserPatch) => patchCurrentUser(patch),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.currentUser(), user);
    },
  });
}
