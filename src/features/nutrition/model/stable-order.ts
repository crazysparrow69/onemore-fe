import { useState } from 'react';

export function keepOrder<T extends { id: string }>(
  order: readonly string[],
  items: readonly T[],
): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const kept = order.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
  const known = new Set(order);
  return [...kept, ...items.filter((item) => !known.has(item.id))];
}

function sameIds(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

export function useStableOrder<T extends { id: string }>(
  key: string,
  items: readonly T[],
  settled: boolean,
): T[] {
  const [frozen, setFrozen] = useState<{ key: string; ids: string[] }>({
    key,
    ids: [],
  });
  const ordered = keepOrder(frozen.key === key ? frozen.ids : [], items);
  const ids = ordered.map((item) => item.id);

  if (settled && (frozen.key !== key || !sameIds(frozen.ids, ids))) {
    setFrozen({ key, ids });
  }

  return ordered;
}
