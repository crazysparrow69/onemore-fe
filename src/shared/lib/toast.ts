import { toast as sonner } from 'sonner';

export const toast = {
  success(message: string) {
    sonner.success(message);
  },
  error(message: string) {
    sonner.error(message);
  },
  info(message: string) {
    sonner.info(message);
  },
  undo(message: string, action: { label: string; onClick: () => void }) {
    sonner.success(message, { action });
  },
};
