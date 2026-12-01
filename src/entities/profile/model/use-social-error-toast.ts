import { useTranslation } from 'react-i18next';
import { socialErrorKey } from '@/entities/profile/model/social-error';
import { toast } from '@/shared/lib';

export function useSocialErrorToast() {
  const { t } = useTranslation();

  return (error: unknown) => {
    toast.error(t(socialErrorKey(error)));
  };
}
