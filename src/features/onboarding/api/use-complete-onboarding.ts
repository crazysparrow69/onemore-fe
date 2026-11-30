import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys, completeOnboarding } from '@/entities/user';

export function useCompleteOnboarding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => completeOnboarding(),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.currentUser(), user);
    },
  });
}
