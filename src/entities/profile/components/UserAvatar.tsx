import { mediaUrl } from '@/entities/media';
import type { Author } from '@/entities/profile/api/profile.service';
import { initials } from '@/entities/user';
import { Avatar } from '@/shared/ui';

function UserAvatar({
  user,
  size = 'md',
  className,
}: {
  user: Author;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <Avatar
      size={size}
      className={className}
      initials={initials({ ...user, email: user.nickname })}
      src={
        user.avatar
          ? mediaUrl(user.avatar, size === 'lg' ? 'avatar_lg' : 'avatar_sm')
          : null
      }
    />
  );
}

export { UserAvatar };
