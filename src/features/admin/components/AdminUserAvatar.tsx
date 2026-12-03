import { mediaUrl } from '@/entities/media';
import { initials } from '@/entities/user';
import type { AdminUserRow } from '@/features/admin/api/admin.service';
import { Avatar } from '@/shared/ui';

function AdminUserAvatar({
  user,
  size = 'md',
}: {
  user: Pick<AdminUserRow, 'name' | 'nickname' | 'email' | 'avatar'>;
  size?: 'md' | 'lg';
}) {
  return (
    <Avatar
      size={size}
      initials={initials(user)}
      src={
        user.avatar
          ? mediaUrl(user.avatar, size === 'lg' ? 'avatar_lg' : 'avatar_sm')
          : null
      }
    />
  );
}

export { AdminUserAvatar };
