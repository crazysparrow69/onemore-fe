import { ArrowUp } from 'lucide-react';
import { type RefObject, useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { QuickReactions } from '@/features/posts/components/QuickReactions';
import { MAX_COMMENT_TEXT, useAddComment } from '@/entities/post';
import { useSocialErrorToast } from '@/entities/profile';
import { uuidV7 } from '@/shared/lib';
import { BottomDock, IconButton, Textarea } from '@/shared/ui';

function CommentComposer({
  postId,
  text,
  onTextChange,
  inputRef,
  autoFocus,
}: {
  postId: string;
  text: string;
  onTextChange: (text: string) => void;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  autoFocus: boolean;
}) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const add = useAddComment(postId);
  const [id, setId] = useState(() => uuidV7());
  const trimmed = text.trim();

  function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!trimmed || add.isPending) {
      return;
    }
    add.mutate(
      { id, text: trimmed },
      {
        onSuccess: () => {
          onTextChange('');
          setId(uuidV7());
        },
        onError: showError,
      },
    );
  }

  const append = (emoji: string) => {
    const next = `${text}${emoji}`;
    if (next.length <= MAX_COMMENT_TEXT) {
      onTextChange(next);
    }
  };

  return (
    <BottomDock>
      <QuickReactions onPick={append} />
      <form
        className="flex items-end gap-2 px-4 pt-1 pb-1"
        noValidate
        onSubmit={send}
      >
        <Textarea
          ref={inputRef}
          value={text}
          rows={1}
          autoFocus={autoFocus}
          maxLength={MAX_COMMENT_TEXT}
          aria-label={t('posts.comment')}
          placeholder={t('posts.addComment')}
          className="field-sizing-content max-h-32 min-h-12 flex-1 resize-none rounded-3xl border-transparent bg-secondary px-4 py-3 text-base md:text-base"
          onChange={(event) => {
            onTextChange(event.target.value);
          }}
        />
        <IconButton
          type="submit"
          aria-label={t('posts.send')}
          disabled={!trimmed || add.isPending}
          className="size-12"
        >
          <ArrowUp aria-hidden />
        </IconButton>
      </form>
    </BottomDock>
  );
}

export { CommentComposer };
