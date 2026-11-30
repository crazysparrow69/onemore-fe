import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from '@/shared/ui/input';

function selection(input: HTMLInputElement) {
  return [input.selectionStart, input.selectionEnd];
}

describe('Input', () => {
  it('selects the whole value of a cell on focus', async () => {
    render(<Input variant="cell" aria-label="Weight" defaultValue="72.5" />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    input.setSelectionRange(2, 2);

    input.focus();

    await waitFor(() => {
      expect(selection(input)).toEqual([0, 4]);
    });
  });

  it('selects the value again when a focused cell is tapped', () => {
    render(<Input variant="cell" aria-label="Weight" defaultValue="72.5" />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    input.focus();
    input.setSelectionRange(2, 2);

    fireEvent.click(input);

    expect(selection(input)).toEqual([0, 4]);
  });

  it('keeps the caret in other inputs', () => {
    render(<Input aria-label="Name" defaultValue="Ada" />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    input.focus();
    input.setSelectionRange(1, 1);

    fireEvent.click(input);

    expect(selection(input)).toEqual([1, 1]);
  });
});
