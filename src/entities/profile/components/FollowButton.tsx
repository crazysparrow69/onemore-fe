import { useTranslation } from 'react-i18next';
import { useFollow } from '@/entities/profile/api/use-profile';
import type { FollowState } from '@/entities/profile/api/profile.service';
import { useSocialErrorToast } from '@/entities/profile/model/use-social-error-toast';
import { Button } from '@/shared/ui';

const LABELS = {
  none: 'social.follow',
  requested: 'social.requested',
  following: 'social.following',
} as const;

function FollowButton({
  userId,
  follow,
  fullWidth = false,
}: {
  userId: string;
  follow: FollowState;
  fullWidth?: boolean;
}) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const change = useFollow();

  const toggle = () => {
    change.mutate(
      { userId, follow: follow === 'none' },
      {
        onError: showError,
      },
    );
  };

  return (
    <Button
      type="button"
      size="control"
      fullWidth={fullWidth}
      variant={follow === 'none' ? 'primary' : 'secondary'}
      aria-pressed={follow !== 'none'}
      loading={change.isPending}
      onClick={toggle}
    >
      {t(LABELS[follow])}
    </Button>
  );
}

export { FollowButton };
