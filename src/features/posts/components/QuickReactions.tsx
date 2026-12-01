import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui';

const REACTIONS = ['💪', '🔥', '👏', '🏋️', '👊', '🥵', '🏆'] as const;

function QuickReactions({ onPick }: { onPick: (emoji: string) => void }) {
  const { t } = useTranslation();

  return (
    <div className="flex justify-between px-4 py-1">
      {REACTIONS.map((emoji) => (
        <Button
          key={emoji}
          type="button"
          variant="bare"
          size="none"
          className="size-11 rounded-full text-2xl active:bg-accent"
          aria-label={t('posts.quickReaction', { emoji })}
          onClick={() => {
            onPick(emoji);
          }}
        >
          {emoji}
        </Button>
      ))}
    </div>
  );
}

export { QuickReactions };
