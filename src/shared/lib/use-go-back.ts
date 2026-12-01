import { useRouter } from '@tanstack/react-router';

export function useGoBack() {
  const router = useRouter();

  return () => {
    if (router.history.canGoBack()) {
      router.history.back();
    } else {
      void router.navigate({ to: '/' });
    }
  };
}
