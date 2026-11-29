import { Eye, EyeOff } from 'lucide-react';
import { type ComponentProps, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/shared/ui/icon-button';
import { Input } from '@/shared/ui/input';
import { Text } from '@/shared/ui/text';

type TextFieldProps = ComponentProps<typeof Input> & {
  label: string;
  error?: string;
};

function TextField({ label, error, id, type, ...props }: TextFieldProps) {
  const { t } = useTranslation();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <Text as="label" htmlFor={inputId} size="sm" tone="muted">
        {label}
      </Text>
      <div className="relative">
        <Input
          id={inputId}
          type={isPassword && revealed ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={isPassword ? 'pr-12' : undefined}
          {...props}
        />
        {isPassword ? (
          <IconButton
            aria-label={t(
              revealed ? 'common.hidePassword' : 'common.showPassword',
            )}
            aria-pressed={revealed}
            className="absolute top-1/2 right-1.5 size-9 -translate-y-1/2 bg-transparent"
            onClick={() => {
              setRevealed((value) => !value);
            }}
          >
            {revealed ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          </IconButton>
        ) : null}
      </div>
      {error ? (
        <Text id={errorId} size="sm" tone="danger">
          {error}
        </Text>
      ) : null}
    </div>
  );
}

export { TextField };
