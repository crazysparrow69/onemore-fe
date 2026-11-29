export const SWIPE_EDGE_PX = 24;
export const SWIPE_MIN_DISTANCE_PX = 64;
export const SWIPE_MAX_DURATION_MS = 800;
const HORIZONTAL_DOMINANCE = 1.5;

export type SwipeAction = 'back' | 'previous' | 'next';

export interface SwipeGesture {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  durationMs: number;
}

export function swipeAction(gesture: SwipeGesture): SwipeAction | null {
  const dx = gesture.endX - gesture.startX;
  const dy = gesture.endY - gesture.startY;
  const horizontal =
    Math.abs(dx) >= SWIPE_MIN_DISTANCE_PX &&
    Math.abs(dx) > Math.abs(dy) * HORIZONTAL_DOMINANCE &&
    gesture.durationMs <= SWIPE_MAX_DURATION_MS;
  if (!horizontal) {
    return null;
  }
  if (dx < 0) {
    return 'next';
  }
  return gesture.startX <= SWIPE_EDGE_PX ? 'back' : 'previous';
}
