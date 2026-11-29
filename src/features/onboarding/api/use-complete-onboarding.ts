import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '@/entities/user/api/auth.keys';
import { completeOnboarding } from '@/entities/user/api/current-user.service';

export function useCompleteOnboarding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => completeOnboarding(),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.currentUser(), user);
    },
  });
}
