import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { UserAvatar } from '@/entities/profile/components/UserAvatar';
import type { Author } from '@/entities/profile/api/profile.service';
import { Text } from '@/shared/ui';

function UserLink({ user, details }: { user: Author; details?: ReactNode }) {
  return (
    <Link
      to="/u/$nickname"
      params={{ nickname: user.nickname }}
      className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <UserAvatar user={user} />
      <span className="flex min-w-0 flex-col">
        <Text as="span" weight="semibold" className="truncate">
          {user.name ?? user.nickname}
        </Text>
        <Text as="span" size="sm" tone="muted" className="truncate">
          {details ?? `@${user.nickname}`}
        </Text>
      </span>
    </Link>
  );
}

export { UserLink };
