import { useTranslation } from 'react-i18next';
import { adminErrorKey } from '@/features/admin/model/errors';
import { toast } from '@/shared/lib';

export function useAdminErrorToast() {
  const { t } = useTranslation();

  return (error: unknown) => {
    toast.error(t(adminErrorKey(error)));
  };
}
