import { type Author, UserAvatar } from '@/entities/profile';

function LikerStack({ likers }: { likers: readonly Author[] }) {
  return (
    <span className="flex shrink-0 -space-x-2" aria-hidden>
      {likers.map((liker) => (
        <UserAvatar
          key={liker.id}
          user={liker}
          size="xs"
          className="ring-2 ring-card"
        />
      ))}
    </span>
  );
}

export { LikerStack };
