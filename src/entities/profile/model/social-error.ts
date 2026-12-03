import { apiErrorKey } from '@/shared/api';

export type SocialErrorKey =
  | 'social.errors.nicknameRequired'
  | 'social.errors.blocked'
  | 'social.errors.accountBlocked'
  | 'errors.generic.description';

export function socialErrorKey(error: unknown): SocialErrorKey {
  return apiErrorKey<SocialErrorKey>(
    error,
    {
      NICKNAME_REQUIRED: 'social.errors.nicknameRequired',
      USER_BLOCKED: 'social.errors.blocked',
      ACCOUNT_BLOCKED: 'social.errors.accountBlocked',
    },
    'errors.generic.description',
  );
}
