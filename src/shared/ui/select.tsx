import { type ComponentProps, useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import {
  inputVariants,
  type InputVariantProps,
} from '@/shared/ui/input-variants';

function selectedLabel(element: HTMLSelectElement | null): string {
  return element?.selectedOptions[0]?.textContent ?? '';
}

function Select({
  className,
  variant = 'outline',
  ref,
  onChange,
  disabled,
  ...props
}: ComponentProps<'select'> & InputVariantProps) {
  const element = useRef<HTMLSelectElement | null>(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    const current = selectedLabel(element.current);
    if (current !== label) {
      setLabel(current);
    }
  }, [label, props.value, props.children]);

  return (
    <div
      className={cn(
        inputVariants({ variant }),
        'relative flex items-center justify-between gap-2 has-[select:focus-visible]:border-ring has-[select:focus-visible]:ring-[3px] has-[select:focus-visible]:ring-ring/50',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
      aria-invalid={props['aria-invalid']}
    >
      <span className="truncate" aria-hidden>
        {label}
      </span>
      <ChevronDown
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <select
        data-slot="select"
        ref={(node) => {
          element.current = node;
          if (typeof ref === 'function') {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
        }}
        disabled={disabled}
        onChange={(event) => {
          setLabel(selectedLabel(event.currentTarget));
          onChange?.(event);
        }}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        {...props}
      />
    </div>
  );
}

export { Select };
