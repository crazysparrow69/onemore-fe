import {
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';

export const LONG_PRESS_MS = 450;
const MOVE_TOLERANCE_PX = 10;

export function useLongPress(onLongPress: () => void) {
  const callback = useRef(onLongPress);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = useRef<{ x: number; y: number } | null>(null);
  const fired = useRef(false);

  useEffect(() => {
    callback.current = onLongPress;
  });

  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    start.current = null;
  }, []);

  useEffect(() => cancel, [cancel]);

  const fire = useCallback(() => {
    cancel();
    if (!fired.current) {
      fired.current = true;
      callback.current();
    }
  }, [cancel]);

  return useMemo(
    () => ({
      onPointerDown: (event: PointerEvent) => {
        cancel();
        fired.current = false;
        if (event.button === 0) {
          start.current = { x: event.clientX, y: event.clientY };
          timer.current = setTimeout(fire, LONG_PRESS_MS);
        }
      },
      onPointerMove: (event: PointerEvent) => {
        const from = start.current;
        if (
          from &&
          Math.hypot(event.clientX - from.x, event.clientY - from.y) >
            MOVE_TOLERANCE_PX
        ) {
          cancel();
        }
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
      onContextMenu: (event: MouseEvent) => {
        event.preventDefault();
        fire();
      },
      onClickCapture: (event: MouseEvent) => {
        if (fired.current) {
          fired.current = false;
          event.preventDefault();
          event.stopPropagation();
        }
      },
    }),
    [cancel, fire],
  );
}
