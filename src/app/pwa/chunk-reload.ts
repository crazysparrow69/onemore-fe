const RELOADED_AT_KEY = 'onemore:chunk-reloaded-at';
const RELOAD_COOLDOWN_MS = 30_000;
const CHUNK_ERROR_PREFIXES = [
  'Failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'Importing a module script failed',
  'Unable to preload CSS',
];

export function isChunkLoadError(error: unknown): boolean {
  return (
    error instanceof Error &&
    CHUNK_ERROR_PREFIXES.some((prefix) => error.message.startsWith(prefix))
  );
}

function reloadedRecently(now: number): boolean {
  const reloadedAt = Number(sessionStorage.getItem(RELOADED_AT_KEY));
  return Number.isFinite(reloadedAt) && now - reloadedAt < RELOAD_COOLDOWN_MS;
}

function reloadPage(): void {
  window.location.reload();
}

export function reloadApp(reload: () => void = reloadPage): void {
  sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
  reload();
}

export function reloadOnChunkError(
  error: unknown,
  reload?: () => void,
): Promise<never> {
  if (!isChunkLoadError(error) || reloadedRecently(Date.now())) {
    throw error;
  }
  reloadApp(reload);
  return new Promise<never>(() => undefined);
}
