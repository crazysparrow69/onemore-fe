import { api } from '@/entities/user/api/http';
import type { ApiClient } from '@/shared/api/client';

const DELETION_TIMEOUT_MS = 60_000;

export async function requestDeletionCode(
  client: ApiClient = api,
): Promise<void> {
  await client.post('/me/deletion/code', {});
}

export async function deleteAccount(
  code: string,
  client: ApiClient = api,
): Promise<void> {
  await client.post(
    '/me/deletion',
    { code },
    { timeoutMs: DELETION_TIMEOUT_MS },
  );
}
