import type { ReactNode } from 'react';
import { useUserPosts } from '@/entities/post/api/use-posts';
import { PostCard } from '@/entities/post/components/PostCard';
import { PagedList } from '@/shared/ui';

function UserPostList({ userId, empty }: { userId: string; empty: ReactNode }) {
  return (
    <PagedList
      query={useUserPosts(userId)}
      empty={empty}
      renderItem={(post) => <PostCard post={post} />}
    />
  );
}

export { UserPostList };
