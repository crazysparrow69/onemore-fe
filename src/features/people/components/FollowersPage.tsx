import { getRouteApi } from '@tanstack/react-router';
import { FollowListPage } from '@/features/people/components/FollowListPage';

const route = getRouteApi('/u/$nickname/followers');

function FollowersPage() {
  const { nickname } = route.useParams();

  return <FollowListPage nickname={nickname} kind="followers" />;
}

export { FollowersPage };
