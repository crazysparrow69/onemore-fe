import { Trash2 } from 'lucide-react';
import { type PointerEvent, type ReactNode, useRef, useState } from 'react';
import { cn } from '@/shared/lib/utils';

const BUTTON_PX = 44;
const GAP_PX = 8;
const REVEAL_PX = BUTTON_PX + GAP_PX;
const INTENT_PX = 8;
const OPEN_THRESHOLD_PX = REVEAL_PX / 2;

interface Drag {
  startX: number;
  startY: number;
  origin: number;
  active: boolean;
}

function SwipeToDelete({
  label,
  onDelete,
  className,
  children,
}: {
  label: string;
  onDelete: () => void;
  className?: string;
  children: ReactNode;
}) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<Drag | null>(null);
  const open = offset < 0 && !dragging;

  function clamp(value: number): number {
    return Math.min(0, Math.max(-REVEAL_PX, value));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    drag.current = {
      startX: event.clientX,
      startY: event.clientY,
      origin: offset,
      active: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current) {
      return;
    }
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.active) {
      if (Math.abs(dx) < INTENT_PX || Math.abs(dx) < Math.abs(dy)) {
        return;
      }
      current.active = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setOffset(clamp(current.origin + dx));
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    drag.current = null;
    if (!current?.active) {
      return;
    }
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setOffset((value) => (value < -OPEN_THRESHOLD_PX ? -REVEAL_PX : 0));
  }

  return (
    <li className={cn('relative overflow-hidden', className)}>
      <button
        type="button"
        aria-label={label}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        className={cn(
          'absolute top-1/2 right-0 flex h-10 w-11 -translate-y-1/2 items-center justify-center rounded-lg bg-destructive text-white outline-none transition-[visibility] duration-200 focus-visible:ring-[3px] focus-visible:ring-ring/50',
          offset === 0 && !dragging ? 'invisible' : '',
        )}
        onClick={onDelete}
      >
        <Trash2 className="size-5" aria-hidden />
      </button>
      <div
        className={cn(
          'relative touch-pan-y bg-background',
          dragging
            ? ''
            : 'transition-transform duration-200 ease-out motion-reduce:transition-none',
        )}
        style={{ transform: `translateX(${String(offset)}px)` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        {children}
      </div>
    </li>
  );
}

export { SwipeToDelete };
