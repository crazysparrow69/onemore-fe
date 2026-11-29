export interface EmailSearch {
  email?: string;
}

export function validateEmailSearch(
  search: Record<string, unknown>,
): EmailSearch {
  const email = typeof search.email === 'string' ? search.email.trim() : '';
  return { email: email.length > 0 && email.length <= 320 ? email : undefined };
}
