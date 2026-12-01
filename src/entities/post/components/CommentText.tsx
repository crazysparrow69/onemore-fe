import { Link } from '@tanstack/react-router';
import { splitMentions } from '@/entities/post/model/mentions';
import { cn } from '@/shared/lib';
import { Text } from '@/shared/ui';

function CommentText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const parts = splitMentions(text).map((part, index) =>
    part.kind === 'text' ? (
      <span key={index}>{part.value}</span>
    ) : (
      <Link
        key={index}
        to="/u/$nickname"
        params={{ nickname: part.nickname }}
        className="text-primary"
      >
        @{part.nickname}
      </Link>
    ),
  );

  return (
    <Text className={cn('break-words whitespace-pre-wrap', className)}>
      {parts}
    </Text>
  );
}

export { CommentText };
