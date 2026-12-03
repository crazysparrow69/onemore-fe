import { z } from 'zod';

export function cursorPageSchema<Item extends z.ZodType>(item: Item) {
  return z.object({
    items: z.array(item),
    nextCursor: z.string().nullable(),
  });
}

export const cursorPaging = {
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (last: { nextCursor: string | null }) =>
    last.nextCursor ?? undefined,
};

export function offsetPageSchema<Item extends z.ZodType>(item: Item) {
  return z.object({
    items: z.array(item),
    total: z.number(),
    nextOffset: z.number().nullable(),
  });
}

export const offsetPaging = {
  initialPageParam: 0,
  getNextPageParam: (last: { nextOffset: number | null }) =>
    last.nextOffset ?? undefined,
};
