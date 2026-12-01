import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LONG_PRESS_MS, useLongPress } from '@/shared/lib/use-long-press';

function Target({
  onLongPress,
  onClick,
}: {
  onLongPress: () => void;
  onClick: () => void;
}) {
  const press = useLongPress(onLongPress);

  return (
    <div {...press}>
      <button type="button" onClick={onClick}>
        like
      </button>
    </div>
  );
}

function setup() {
  const onLongPress = vi.fn();
  const onClick = vi.fn();
  render(<Target onLongPress={onLongPress} onClick={onClick} />);
  return { onLongPress, onClick, button: screen.getByRole('button') };
}

describe('useLongPress', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('fires after the hold and swallows the click that follows', () => {
    const { onLongPress, onClick, button } = setup();

    fireEvent.pointerDown(button, { button: 0 });
    vi.advanceTimersByTime(LONG_PRESS_MS);
    fireEvent.pointerUp(button);
    fireEvent.click(button);

    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('leaves a short tap alone', () => {
    const { onLongPress, onClick, button } = setup();

    fireEvent.pointerDown(button, { button: 0 });
    vi.advanceTimersByTime(LONG_PRESS_MS - 1);
    fireEvent.pointerUp(button);
    fireEvent.click(button);
    vi.advanceTimersByTime(LONG_PRESS_MS);

    expect(onLongPress).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('gives up when the finger moves, as in a scroll', () => {
    const { onLongPress, button } = setup();

    fireEvent.pointerDown(button, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(button, { clientX: 0, clientY: 40 });
    vi.advanceTimersByTime(LONG_PRESS_MS);

    expect(onLongPress).not.toHaveBeenCalled();
  });

  it('fires once when the browser also sends a context menu', () => {
    const { onLongPress, button } = setup();

    fireEvent.pointerDown(button, { button: 0 });
    vi.advanceTimersByTime(LONG_PRESS_MS);
    fireEvent.contextMenu(button);

    expect(onLongPress).toHaveBeenCalledTimes(1);
  });
});
