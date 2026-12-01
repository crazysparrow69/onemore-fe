import type { ReactNode } from 'react';
import type { UserCard } from '@/entities/profile/api/profile.service';
import { FollowButton } from '@/entities/profile/components/FollowButton';
import { UserLink } from '@/entities/profile/components/UserLink';
import { PagedList, type PagedQuery } from '@/shared/ui';

function followButtonOf(user: UserCard): ReactNode {
  return user.isMe ? null : (
    <FollowButton userId={user.id} follow={user.follow} />
  );
}

function UserList({
  query,
  empty,
  actions = followButtonOf,
}: {
  query: PagedQuery<UserCard>;
  empty: ReactNode;
  actions?: (user: UserCard) => ReactNode;
}) {
  return (
    <PagedList
      query={query}
      empty={empty}
      renderItem={(user) => (
        <div className="flex items-center gap-3">
          <UserLink user={user} />
          {actions(user)}
        </div>
      )}
    />
  );
}

export { UserList };
