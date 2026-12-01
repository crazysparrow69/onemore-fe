import type { ApiClient } from '@/shared/api/client';

export async function setFlag(
  client: ApiClient,
  path: string,
  on: boolean,
): Promise<void> {
  if (on) {
    await client.put(path, {});
  } else {
    await client.delete(path);
  }
}
