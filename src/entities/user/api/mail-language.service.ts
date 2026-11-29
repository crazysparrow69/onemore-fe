import { api } from '@/entities/user/api/http';
import { i18n } from '@/shared/i18n';
import { isLanguage } from '@/shared/i18n/language';
import type { ApiClient } from '@/shared/api/client';

export async function rememberMailLanguage(
  email: string,
  client: ApiClient = api,
): Promise<void> {
  const language = isLanguage(i18n.language) ? i18n.language : 'en';
  try {
    await client.put('/auth/mail-language', { email, language });
  } catch {
    return;
  }
}
