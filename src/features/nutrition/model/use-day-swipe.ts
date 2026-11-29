import { useRouter } from '@tanstack/react-router';
import { useRef, type TouchEvent } from 'react';
import { shiftLocalDate } from '@/shared/lib/local-date';
import { swipeAction } from '@/shared/lib/swipe';
import { diarySearch } from '@/features/nutrition/model/search';

interface Start {
  x: number;
  y: number;
  at: number;
}

export function useDaySwipe(date: string, today: string) {
  const router = useRouter();
  const start = useRef<Start | null>(null);

  function go(target: string) {
    void router.navigate({
      to: '/nutrition',
      search: diarySearch(target, today),
    });
  }

  function onTouchStart(event: TouchEvent<HTMLElement>) {
    const touch = event.touches[0];
    const inside = event.currentTarget.contains(event.target as Node);
    start.current =
      touch && event.touches.length === 1 && inside
        ? { x: touch.clientX, y: touch.clientY, at: event.timeStamp }
        : null;
  }

  function onTouchEnd(event: TouchEvent<HTMLElement>) {
    const origin = start.current;
    const touch = event.changedTouches[0];
    start.current = null;
    if (!origin || !touch) {
      return;
    }
    const action = swipeAction({
      startX: origin.x,
      startY: origin.y,
      endX: touch.clientX,
      endY: touch.clientY,
      durationMs: event.timeStamp - origin.at,
    });
    if (action === 'back') {
      if (router.history.canGoBack()) {
        router.history.back();
      }
    } else if (action === 'previous') {
      go(shiftLocalDate(date, -1));
    } else if (action === 'next' && date < today) {
      go(shiftLocalDate(date, 1));
    }
  }

  return { onTouchStart, onTouchEnd };
}
