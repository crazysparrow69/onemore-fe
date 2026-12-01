import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Post } from '@/entities/post/api/posts.service';
import { LikerStack } from '@/entities/post/components/LikerStack';
import { LikesSheet } from '@/entities/post/components/LikesSheet';
import { Button } from '@/shared/ui';

function PostLikes({
  post,
  summary,
}: {
  post: Post;
  summary: 'names' | 'count';
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [first] = post.likers;

  if (post.likeCount === 0) {
    return null;
  }

  function label(): string {
    if (summary === 'count' || !first) {
      return t('posts.likesCount', { count: post.likeCount });
    }
    return t(post.likeCount === 1 ? 'posts.likedByOne' : 'posts.likedByMore', {
      nickname: first.nickname,
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="bare"
        size="none"
        className="min-h-9 min-w-0 justify-start gap-2 text-sm font-normal"
        onClick={() => {
          setOpen(true);
        }}
      >
        <LikerStack likers={post.likers} />
        <span className="min-w-0 truncate">{label()}</span>
      </Button>
      {open ? (
        <LikesSheet
          postId={post.id}
          onClose={() => {
            setOpen(false);
          }}
        />
      ) : null}
    </>
  );
}

export { PostLikes };
