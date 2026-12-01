import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys, patchCurrentUser, type UserPatch } from '@/entities/user';
import { SOCIAL_KEY } from '@/shared/lib';

export function useUpdateCurrentUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patch: UserPatch) => patchCurrentUser(patch),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.currentUser(), user);
      void queryClient.invalidateQueries({ queryKey: SOCIAL_KEY });
    },
  });
}
