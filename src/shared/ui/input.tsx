import { type ComponentProps, type FocusEvent, type MouseEvent } from 'react';
import { cn } from '@/shared/lib/utils';
import {
  inputVariants,
  type InputVariantProps,
} from '@/shared/ui/input-variants';

function selectContent(input: HTMLInputElement) {
  if (document.activeElement === input) {
    input.setSelectionRange(0, input.value.length);
  }
}

function Input({
  className,
  type,
  variant,
  onFocus,
  onClick,
  ...props
}: ComponentProps<'input'> & InputVariantProps) {
  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    onFocus?.(event);
    if (variant === 'cell') {
      const input = event.currentTarget;
      requestAnimationFrame(() => {
        selectContent(input);
      });
    }
  };

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event);
    if (variant === 'cell') {
      selectContent(event.currentTarget);
    }
  };

  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputVariants({ variant }), className)}
      onFocus={handleFocus}
      onClick={handleClick}
      {...props}
    />
  );
}

export { Input };
