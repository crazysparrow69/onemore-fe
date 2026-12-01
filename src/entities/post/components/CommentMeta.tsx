import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Comment } from '@/entities/post/api/posts.service';
import { relativeTime } from '@/entities/post/model/relative-time';
import { Text } from '@/shared/ui';

function CommentMeta({ comment }: { comment: Comment }) {
  const { t, i18n } = useTranslation();
  const [now] = useState(() => Date.now());
  const age = relativeTime(comment.createdAt, now);

  function ageLabel(): string {
    if (age.unit === 'date') {
      return new Intl.DateTimeFormat(i18n.language, {
        day: 'numeric',
        month: 'short',
      }).format(new Date(comment.createdAt));
    }
    return age.unit === 'now'
      ? t('time.now')
      : t(`time.${age.unit}`, { count: age.count });
  }

  return (
    <span className="flex items-baseline gap-1.5">
      <Link
        to="/u/$nickname"
        params={{ nickname: comment.author.nickname }}
        className="min-w-0 truncate text-sm font-semibold"
      >
        {comment.author.nickname}
      </Link>
      <Text as="span" size="sm" tone="muted" className="shrink-0">
        {ageLabel()}
      </Text>
    </span>
  );
}

export { CommentMeta };
