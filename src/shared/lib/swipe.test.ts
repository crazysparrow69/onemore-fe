import { describe, expect, it } from 'vitest';
import { swipeAction, type SwipeGesture } from '@/shared/lib/swipe';

function gesture(overrides: Partial<SwipeGesture>): SwipeGesture {
  return {
    startX: 150,
    startY: 300,
    endX: 150,
    endY: 300,
    durationMs: 200,
    ...overrides,
  };
}

describe('swipeAction', () => {
  it('goes to the next item on a swipe to the left', () => {
    expect(swipeAction(gesture({ endX: 40 }))).toBe('next');
  });

  it('goes to the previous item on a swipe to the right', () => {
    expect(swipeAction(gesture({ endX: 260 }))).toBe('previous');
  });

  it('goes back when the swipe to the right starts at the left edge', () => {
    expect(swipeAction(gesture({ startX: 6, endX: 140 }))).toBe('back');
  });

  it('treats a swipe to the left from the left edge as next', () => {
    expect(swipeAction(gesture({ startX: 6, endX: -90 }))).toBe('next');
  });

  it('ignores short, slow or mostly vertical moves', () => {
    expect(swipeAction(gesture({ endX: 190 }))).toBeNull();
    expect(swipeAction(gesture({ endX: 300, durationMs: 1500 }))).toBeNull();
    expect(swipeAction(gesture({ endX: 260, endY: 480 }))).toBeNull();
  });
});
