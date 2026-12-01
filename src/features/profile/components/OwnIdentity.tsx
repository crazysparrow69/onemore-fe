import { mediaUrl } from '@/entities/media';
import { type CurrentUser, initials } from '@/entities/user';
import { Avatar, Text } from '@/shared/ui';

function OwnIdentity({ user }: { user: CurrentUser }) {
  return (
    <div className="flex items-center gap-4">
      <Avatar
        size="lg"
        initials={initials(user)}
        src={user.avatar ? mediaUrl(user.avatar, 'avatar_lg') : null}
      />
      <Text size="lg" weight="semibold" className="min-w-0 truncate">
        {user.name ?? user.email}
      </Text>
    </div>
  );
}

export { OwnIdentity };
