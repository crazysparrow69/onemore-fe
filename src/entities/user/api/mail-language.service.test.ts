import { describe, expect, it, vi } from 'vitest';
import { i18n } from '@/shared/i18n';
import { rememberMailLanguage } from '@/entities/user/api/mail-language.service';
import type { ApiClient } from '@/shared/api/client';

vi.mock('@/entities/user/api/http', () => ({ api: {} }));

function client(put: ApiClient['put']): ApiClient {
  return {
    get: vi.fn(),
    post: vi.fn(),
    put,
    patch: vi.fn(),
    delete: vi.fn(),
  };
}

describe('rememberMailLanguage', () => {
  it('sends the address with the current interface language', async () => {
    const put = vi.fn<ApiClient['put']>(() => Promise.resolve(undefined));
    await i18n.changeLanguage('uk');

    await rememberMailLanguage('a@b.co', client(put));

    expect(put).toHaveBeenCalledWith('/auth/mail-language', {
      email: 'a@b.co',
      language: 'uk',
    });
  });

  it('never fails the caller', async () => {
    const put = vi.fn<ApiClient['put']>(() =>
      Promise.reject(new Error('down')),
    );

    await expect(
      rememberMailLanguage('a@b.co', client(put)),
    ).resolves.toBeUndefined();
  });
});
