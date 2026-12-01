import type { ReactNode } from 'react';
import { useFeed } from '@/entities/post/api/use-posts';
import { PostCard } from '@/entities/post/components/PostCard';
import { PagedList } from '@/shared/ui';

function FeedList({ empty }: { empty: ReactNode }) {
  return (
    <PagedList
      query={useFeed()}
      empty={empty}
      renderItem={(post) => <PostCard post={post} />}
    />
  );
}

export { FeedList };
