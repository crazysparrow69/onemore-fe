import { Link } from '@tanstack/react-router';
import type { Profile } from '@/entities/profile';
import { Text } from '@/shared/ui';

function CountLink({
  profile,
  kind,
  label,
  count,
}: {
  profile: Profile;
  kind: 'followers' | 'following';
  label: string;
  count: number;
}) {
  const content = (
    <span className="flex flex-col">
      <Text as="span" size="lg" weight="semibold" numeric>
        {count}
      </Text>
      <Text as="span" size="xs" tone="muted">
        {label}
      </Text>
    </span>
  );

  return (
    <div>
      {profile.canViewPosts ? (
        <Link
          to={`/u/$nickname/${kind}`}
          params={{ nickname: profile.nickname }}
          className="block rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}

export { CountLink };
