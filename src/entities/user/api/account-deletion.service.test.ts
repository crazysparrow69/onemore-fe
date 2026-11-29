import { describe, expect, it, vi } from 'vitest';
import {
  deleteAccount,
  requestDeletionCode,
} from '@/entities/user/api/account-deletion.service';
import type { ApiClient } from '@/shared/api/client';

vi.mock('@/entities/user/api/http', () => ({ api: {} }));

function client(post: ApiClient['post']): ApiClient {
  return {
    get: vi.fn(),
    post,
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  };
}

describe('account deletion service', () => {
  it('asks the backend to email a code', async () => {
    const post = vi.fn<ApiClient['post']>(() => Promise.resolve(undefined));

    await requestDeletionCode(client(post));

    expect(post).toHaveBeenCalledWith('/me/deletion/code', {});
  });

  it('sends the code with a timeout longer than the default', async () => {
    const post = vi.fn<ApiClient['post']>(() => Promise.resolve(undefined));

    await deleteAccount('123456', client(post));

    expect(post).toHaveBeenCalledWith(
      '/me/deletion',
      { code: '123456' },
      { timeoutMs: expect.any(Number) as number },
    );
    const options = post.mock.calls[0]?.[2];
    expect(options?.timeoutMs).toBeGreaterThan(10_000);
  });
});
