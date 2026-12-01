export { isAuthFailure } from '@/entities/user/api/auth-error';
export { authKeys } from '@/entities/user/api/auth.keys';
export { getSession } from '@/entities/user/api/auth.service';
export { currentUserQuery } from '@/entities/user/api/current-user.query';
export {
  completeOnboarding,
  type CurrentUser,
  fetchCurrentUser,
  patchCurrentUser,
  type ProfileVisibility,
  type Units,
  UNITS,
  type UserPatch,
  WORKOUTS_VISIBILITIES,
} from '@/entities/user/api/current-user.service';
export { api } from '@/entities/user/api/http';
export {
  useDeleteAccount,
  useRequestDeletionCode,
} from '@/entities/user/api/use-account-deletion';
export {
  useCheckResetCode,
  useCurrentUser,
  useGoogleSignIn,
  useRequestPasswordReset,
  useResendVerification,
  useResetPassword,
  useSignIn,
  useSignOut,
  useSignUp,
  useVerifyEmail,
} from '@/entities/user/api/use-auth';
export { useToday } from '@/entities/user/api/use-today';
export { initials } from '@/entities/user/model/initials';
