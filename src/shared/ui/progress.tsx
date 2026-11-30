import { Progress as ProgressPrimitive } from 'radix-ui';
import { cn } from '@/shared/lib';

const TONE_CLASSES = {
  progress: 'bg-primary',
  done: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
} as const;

function Progress({
  value,
  max,
  tone = 'progress',
  size = 'md',
  className,
  'aria-label': label,
}: {
  value: number;
  max: number;
  tone?: keyof typeof TONE_CLASSES;
  size?: 'sm' | 'md';
  className?: string;
  'aria-label': string;
}) {
  const total = Math.max(max, 1);
  const filled = Math.min(Math.max(value, 0), total);

  return (
    <ProgressPrimitive.Root
      value={filled}
      max={total}
      aria-label={label}
      className={cn(
        'relative w-full overflow-hidden rounded-full bg-secondary',
        size === 'sm' ? 'h-1.5' : 'h-2.5',
        className,
      )}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          'h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none',
          TONE_CLASSES[tone],
        )}
        style={{ width: `${String((filled / total) * 100)}%` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
