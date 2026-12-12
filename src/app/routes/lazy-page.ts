import { lazyRouteComponent } from '@tanstack/react-router';
import { reloadOnChunkError } from '@/app/pwa/chunk-reload';

export function lazyPage<
  TModule extends Record<string, unknown>,
  TKey extends keyof TModule,
>(
  importer: () => Promise<TModule>,
  exportName: TKey,
): ReturnType<typeof lazyRouteComponent<TModule, TKey>> {
  return lazyRouteComponent(
    () => importer().catch(reloadOnChunkError),
    exportName,
  );
}
