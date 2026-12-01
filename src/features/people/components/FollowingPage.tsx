import { getRouteApi } from '@tanstack/react-router';
import { FollowListPage } from '@/features/people/components/FollowListPage';

const route = getRouteApi('/u/$nickname/following');

function FollowingPage() {
  const { nickname } = route.useParams();

  return <FollowListPage nickname={nickname} kind="following" />;
}

export { FollowingPage };
