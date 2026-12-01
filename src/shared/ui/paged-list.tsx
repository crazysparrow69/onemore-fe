import type { ReactNode } from 'react';
import { cn } from '@/shared/lib';
import { ErrorState } from '@/shared/ui/error-state';
import { LoadMore } from '@/shared/ui/load-more';
import { Skeleton } from '@/shared/ui/skeleton';

export interface PagedQuery<Item> {
  data?: { pages: { items: Item[] }[] };
  isPending: boolean;
  isError: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  refetch: () => unknown;
  fetchNextPage: () => unknown;
}

function PagedList<Item extends { id: string }>({
  query,
  renderItem,
  empty,
  className = 'flex flex-col gap-3',
  skeletonClassName = 'h-16',
}: {
  query: PagedQuery<Item>;
  renderItem: (item: Item) => ReactNode;
  empty: ReactNode;
  className?: string;
  skeletonClassName?: string;
}) {
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const loading = query.isPending || query.isFetchingNextPage;
  const skeleton = cn('w-full rounded-xl', skeletonClassName);

  return (
    <div className="flex flex-col gap-3">
      {items.length > 0 ? (
        <ul className={className}>
          {items.map((item) => (
            <li key={item.id}>{renderItem(item)}</li>
          ))}
        </ul>
      ) : null}
      {query.data && !query.isError && items.length === 0 ? empty : null}
      {loading ? (
        <div className="flex flex-col gap-3" aria-hidden>
          <Skeleton className={skeleton} />
          <Skeleton className={skeleton} />
        </div>
      ) : null}
      {query.isError ? (
        <ErrorState
          className="py-4"
          onRetry={() => {
            void query.refetch();
          }}
        />
      ) : null}
      {query.hasNextPage && !loading && !query.isError ? (
        <LoadMore
          onVisible={() => {
            void query.fetchNextPage();
          }}
        />
      ) : null}
    </div>
  );
}

export { PagedList };
