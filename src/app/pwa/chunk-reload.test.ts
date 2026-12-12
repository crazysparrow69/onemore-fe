import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isChunkLoadError, reloadOnChunkError } from '@/app/pwa/chunk-reload';

const chunkError = () => new TypeError('Importing a module script failed.');

describe('isChunkLoadError', () => {
  it.each([
    'Importing a module script failed.',
    'Failed to fetch dynamically imported module: https://x/a.js',
    'error loading dynamically imported module: https://x/a.js',
    'Unable to preload CSS for /assets/a.css',
  ])('recognizes "%s"', (message) => {
    expect(isChunkLoadError(new TypeError(message))).toBe(true);
  });

  it('ignores other errors', () => {
    expect(isChunkLoadError(new TypeError('x is undefined'))).toBe(false);
    expect(isChunkLoadError('Importing a module script failed.')).toBe(false);
  });
});

describe('reloadOnChunkError', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('reloads the app instead of failing on a chunk error', () => {
    const reload = vi.fn();

    void reloadOnChunkError(chunkError(), reload);

    expect(reload).toHaveBeenCalledOnce();
  });

  it('rethrows other errors without reloading', () => {
    const reload = vi.fn();
    const error = new Error('boom');

    expect(() => reloadOnChunkError(error, reload)).toThrow(error);
    expect(reload).not.toHaveBeenCalled();
  });

  it('rethrows when the app was just reloaded and reloads again later', () => {
    const reload = vi.fn();
    void reloadOnChunkError(chunkError(), reload);

    vi.advanceTimersByTime(5_000);
    expect(() => reloadOnChunkError(chunkError(), reload)).toThrow(TypeError);
    expect(reload).toHaveBeenCalledOnce();

    vi.advanceTimersByTime(60_000);
    void reloadOnChunkError(chunkError(), reload);
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
