import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SwipeToDelete } from '@/shared/ui/swipe-to-delete';

function swipe(target: HTMLElement, dx: number, dy = 0) {
  fireEvent.pointerDown(target, { clientX: 200, clientY: 100, pointerId: 1 });
  fireEvent.pointerMove(target, {
    clientX: 200 + dx,
    clientY: 100 + dy,
    pointerId: 1,
  });
  fireEvent.pointerUp(target, {
    clientX: 200 + dx,
    clientY: 100 + dy,
    pointerId: 1,
  });
}

function setup(onDelete = vi.fn()) {
  render(
    <ul>
      <SwipeToDelete label="Remove" onDelete={onDelete}>
        <span>Row</span>
      </SwipeToDelete>
    </ul>,
  );
  const row = screen.getByText('Row').parentElement;
  if (!row) {
    throw new Error('Missing row');
  }
  return { row, onDelete };
}

const removeButton = () => screen.getByLabelText('Remove');

describe('SwipeToDelete', () => {
  beforeEach(() => {
    HTMLElement.prototype.setPointerCapture = vi.fn();
    HTMLElement.prototype.releasePointerCapture = vi.fn();
    HTMLElement.prototype.hasPointerCapture = vi.fn(() => true);
  });

  it('keeps the delete button hidden until the row is swiped left', () => {
    const { row } = setup();
    expect(removeButton().getAttribute('aria-hidden')).toBe('true');

    swipe(row, -60);
    expect(row.style.transform).toBe('translateX(-52px)');
    expect(removeButton().getAttribute('aria-hidden')).toBe('false');
  });

  it('snaps back after a short swipe', () => {
    const { row } = setup();
    swipe(row, -20);
    expect(row.style.transform).toBe('translateX(0px)');
  });

  it('ignores a mostly vertical gesture so the page can scroll', () => {
    const { row } = setup();
    swipe(row, -30, 60);
    expect(row.style.transform).toBe('translateX(0px)');
  });

  it('deletes through the revealed button', () => {
    const { row, onDelete } = setup();
    swipe(row, -60);
    fireEvent.click(removeButton());
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
