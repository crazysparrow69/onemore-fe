import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from '@/shared/ui/button';

function translateTextNodes(element: HTMLElement) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) {
    nodes.push(walker.currentNode as Text);
  }
  for (const node of nodes) {
    const replacement = document.createElement('span');
    replacement.textContent = node.textContent;
    node.replaceWith(replacement);
  }
}

describe('Button', () => {
  it('shows the spinner after a page translator rewrote its label', () => {
    const { rerender } = render(<Button>Save</Button>);
    translateTextNodes(screen.getByRole('button'));

    expect(() => {
      rerender(<Button loading>Save</Button>);
    }).not.toThrow();
    expect(screen.getByRole('button').getAttribute('aria-busy')).toBe('true');
    expect(screen.getByRole('button').querySelector('svg')).not.toBeNull();
  });
});
