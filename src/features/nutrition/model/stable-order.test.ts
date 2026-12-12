import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  keepOrder,
  useStableOrder,
} from '@/features/nutrition/model/stable-order';

const item = (id: string) => ({ id });
const idsOf = (items: readonly { id: string }[]) => items.map((i) => i.id);

describe('keepOrder', () => {
  it('keeps the known order, appends new items and drops missing ones', () => {
    expect(
      idsOf(keepOrder(['a', 'b', 'c'], [item('c'), item('d'), item('a')])),
    ).toEqual(['a', 'c', 'd']);
  });

  it('keeps the order of the items when nothing is known', () => {
    expect(idsOf(keepOrder([], [item('b'), item('a')]))).toEqual(['b', 'a']);
  });
});

describe('useStableOrder', () => {
  function setup(initial: { key: string; ids: string[]; settled: boolean }) {
    return renderHook(
      (props: { key: string; ids: string[]; settled: boolean }) =>
        idsOf(useStableOrder(props.key, props.ids.map(item), props.settled)),
      { initialProps: initial },
    );
  }

  it('does not reorder a list that is refreshed under the same query', () => {
    const { result, rerender } = setup({
      key: '',
      ids: ['a', 'b', 'c'],
      settled: true,
    });

    rerender({ key: '', ids: ['c', 'a', 'b'], settled: true });

    expect(result.current).toEqual(['a', 'b', 'c']);
  });

  it('puts a new item at the end of the frozen order', () => {
    const { result, rerender } = setup({
      key: '',
      ids: ['a', 'b'],
      settled: true,
    });

    rerender({ key: '', ids: ['c', 'b', 'a'], settled: true });

    expect(result.current).toEqual(['a', 'b', 'c']);
  });

  it('takes the new order for a new query once it has loaded', () => {
    const { result, rerender } = setup({
      key: '',
      ids: ['a', 'b', 'c'],
      settled: true,
    });

    act(() => {
      rerender({ key: 'o', ids: ['a', 'b', 'c'], settled: false });
    });
    expect(result.current).toEqual(['a', 'b', 'c']);

    act(() => {
      rerender({ key: 'o', ids: ['c', 'a'], settled: true });
    });
    expect(result.current).toEqual(['c', 'a']);
  });

  it('shows the first load in the order of the server', () => {
    const { result } = setup({ key: '', ids: ['b', 'a'], settled: true });

    expect(result.current).toEqual(['b', 'a']);
  });
});
