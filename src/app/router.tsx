import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  type RouterHistory,
} from '@tanstack/react-router';
import { RootLayout } from '@/app/layout/RootLayout';
import { HomePage } from '@/app/routes/HomePage';
import { NotFoundPage } from '@/app/routes/NotFoundPage';
import { PendingScreen } from '@/app/routes/PendingScreen';
import { RouteErrorPage } from '@/app/routes/RouteErrorPage';
import {
  validateCatalogSearch,
  validateNewExerciseSearch,
} from '@/entities/exercise';
import { requireSocialAccess } from '@/features/account/model/guards';
import { requireAdmin } from '@/features/admin/model/guards';
import {
  validateCatalogSearch as validateAdminCatalogSearch,
  validateReportsSearch,
  validateUsersSearch,
} from '@/features/admin/model/search';
import { completeSocialSignIn } from '@/features/auth/model/callback';
import { requireGuest, requireUser } from '@/features/auth/model/guards';
import { validateEmailSearch } from '@/features/auth/model/search';
import {
  validateAddFoodSearch,
  validateDiarySearch,
  validateEditFoodSearch,
} from '@/features/nutrition/model/search';
import {
  requireNotOnboarded,
  requireOnboarded,
} from '@/features/onboarding/model/guards';
import { validateOnboardingSearch } from '@/features/onboarding/model/search';
import { validatePeopleSearch } from '@/features/people/model/search';
import {
  validateCommentsSearch,
  validateNewPostSearch,
} from '@/features/posts/model/search';
import { validateProfileSearch } from '@/features/profile/model/search';
import { authKeys } from '@/entities/user';
import { hasErrorCode } from '@/shared/api';
import { captureError } from '@/shared/lib';

export interface RouterContext {
  queryClient: QueryClient;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
  errorComponent: RouteErrorPage,
});

const authed = {
  getParentRoute: () => rootRoute,
  beforeLoad: async ({ context }: { context: RouterContext }) => {
    await requireUser();
    await requireOnboarded(context.queryClient);
  },
};

const social = {
  getParentRoute: () => rootRoute,
  beforeLoad: async ({ context }: { context: RouterContext }) => {
    await requireUser();
    await requireOnboarded(context.queryClient);
    await requireSocialAccess(context.queryClient);
  },
};

const admin = {
  getParentRoute: () => rootRoute,
  beforeLoad: async ({ context }: { context: RouterContext }) => {
    await requireUser();
    await requireOnboarded(context.queryClient);
    await requireAdmin(context.queryClient);
  },
};

const guest = {
  getParentRoute: () => rootRoute,
  beforeLoad: () => requireGuest(),
};

const indexRoute = createRoute({
  ...authed,
  path: '/',
  component: HomePage,
});

const profileRoute = createRoute({
  ...authed,
  path: '/profile',
  validateSearch: validateProfileSearch,
  component: lazyRouteComponent(
    () => import('@/features/profile'),
    'OwnProfilePage',
  ),
});

const userProfileRoute = createRoute({
  ...social,
  path: '/u/$nickname',
  validateSearch: validateProfileSearch,
  component: lazyRouteComponent(
    () => import('@/features/profile'),
    'UserProfilePage',
  ),
});

const followersRoute = createRoute({
  ...social,
  path: '/u/$nickname/followers',
  component: lazyRouteComponent(
    () => import('@/features/people'),
    'FollowersPage',
  ),
});

const followingRoute = createRoute({
  ...social,
  path: '/u/$nickname/following',
  component: lazyRouteComponent(
    () => import('@/features/people'),
    'FollowingPage',
  ),
});

const userWorkoutRoute = createRoute({
  ...social,
  path: '/u/$nickname/workouts/$workoutId',
  component: lazyRouteComponent(
    () => import('@/features/posts'),
    'UserWorkoutPage',
  ),
});

const peopleRoute = createRoute({
  ...social,
  path: '/people',
  validateSearch: validatePeopleSearch,
  component: lazyRouteComponent(
    () => import('@/features/people'),
    'PeoplePage',
  ),
});

const followRequestsRoute = createRoute({
  ...social,
  path: '/people/requests',
  component: lazyRouteComponent(
    () => import('@/features/people'),
    'RequestsPage',
  ),
});

const blockedRoute = createRoute({
  ...social,
  path: '/people/blocked',
  component: lazyRouteComponent(
    () => import('@/features/people'),
    'BlockedPage',
  ),
});

const postNewRoute = createRoute({
  ...social,
  path: '/posts/new',
  validateSearch: validateNewPostSearch,
  component: lazyRouteComponent(
    () => import('@/features/posts'),
    'PostNewPage',
  ),
});

const postRoute = createRoute({
  ...social,
  path: '/posts/$postId',
  component: lazyRouteComponent(() => import('@/features/posts'), 'PostPage'),
});

const postCommentsRoute = createRoute({
  ...social,
  path: '/posts/$postId/comments',
  validateSearch: validateCommentsSearch,
  component: lazyRouteComponent(
    () => import('@/features/posts'),
    'CommentsPage',
  ),
});

const postEditRoute = createRoute({
  ...social,
  path: '/posts/$postId/edit',
  component: lazyRouteComponent(
    () => import('@/features/posts'),
    'PostEditPage',
  ),
});

const postWorkoutRoute = createRoute({
  ...social,
  path: '/posts/$postId/workout',
  component: lazyRouteComponent(
    () => import('@/features/posts'),
    'PostWorkoutPage',
  ),
});

const profileEditRoute = createRoute({
  ...authed,
  path: '/profile/edit',
  component: lazyRouteComponent(
    () => import('@/features/account'),
    'ProfileEditPage',
  ),
});

const settingsRoute = createRoute({
  ...authed,
  path: '/settings',
  component: lazyRouteComponent(
    () => import('@/features/account'),
    'SettingsPage',
  ),
});

const deleteAccountRoute = createRoute({
  ...authed,
  path: '/settings/delete-account',
  component: lazyRouteComponent(
    () => import('@/features/account'),
    'DeleteAccountPage',
  ),
});

const bodyRoute = createRoute({
  ...authed,
  path: '/body',
  component: lazyRouteComponent(() => import('@/features/body'), 'BodyPage'),
});

const bodySetupRoute = createRoute({
  ...authed,
  path: '/body/setup',
  component: lazyRouteComponent(
    () => import('@/features/body'),
    'BodySetupPage',
  ),
});

const bodyEditRoute = createRoute({
  ...authed,
  path: '/body/edit',
  component: lazyRouteComponent(
    () => import('@/features/body'),
    'BodyEditPage',
  ),
});

const goalEditRoute = createRoute({
  ...authed,
  path: '/body/goal',
  component: lazyRouteComponent(
    () => import('@/features/body'),
    'GoalEditPage',
  ),
});

const weightRoute = createRoute({
  ...authed,
  path: '/weight',
  component: lazyRouteComponent(
    () => import('@/features/body'),
    'WeightLogPage',
  ),
});

const nutritionRoute = createRoute({
  ...authed,
  path: '/nutrition',
  validateSearch: validateDiarySearch,
  component: lazyRouteComponent(
    () => import('@/features/nutrition'),
    'DiaryPage',
  ),
});

const nutritionAddRoute = createRoute({
  ...authed,
  path: '/nutrition/add',
  validateSearch: validateAddFoodSearch,
  component: lazyRouteComponent(
    () => import('@/features/nutrition'),
    'AddFoodPage',
  ),
});

const nutritionEditRoute = createRoute({
  ...authed,
  path: '/nutrition/edit',
  validateSearch: validateEditFoodSearch,
  component: lazyRouteComponent(
    () => import('@/features/nutrition'),
    'EditFoodPage',
  ),
});

const onboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/onboarding',
  beforeLoad: async ({ context }) => {
    await requireUser();
    await requireNotOnboarded(context.queryClient);
  },
  validateSearch: validateOnboardingSearch,
  component: lazyRouteComponent(
    () => import('@/features/onboarding'),
    'OnboardingPage',
  ),
});

const exercisesRoute = createRoute({
  ...authed,
  path: '/exercises',
  validateSearch: validateCatalogSearch,
  component: lazyRouteComponent(
    () => import('@/features/exercises'),
    'ExerciseListPage',
  ),
});

const exerciseNewRoute = createRoute({
  ...authed,
  path: '/exercises/new',
  validateSearch: validateNewExerciseSearch,
  component: lazyRouteComponent(
    () => import('@/features/exercises'),
    'ExerciseCreatePage',
  ),
});

const exerciseEditRoute = createRoute({
  ...authed,
  path: '/exercises/$exerciseId/edit',
  component: lazyRouteComponent(
    () => import('@/features/exercises'),
    'ExerciseEditPage',
  ),
});

const exerciseRoute = createRoute({
  ...authed,
  path: '/exercises/$exerciseId',
  component: lazyRouteComponent(
    () => import('@/features/exercises'),
    'ExercisePage',
  ),
});

const workoutRoute = createRoute({
  ...authed,
  path: '/workout',
  component: lazyRouteComponent(
    () => import('@/features/workouts'),
    'ActiveWorkoutPage',
  ),
});

const workoutAddRoute = createRoute({
  ...authed,
  path: '/workout/add',
  validateSearch: validateCatalogSearch,
  component: lazyRouteComponent(
    () => import('@/features/workouts'),
    'ExercisePickerPage',
  ),
});

const workoutFinishRoute = createRoute({
  ...authed,
  path: '/workout/finish',
  component: lazyRouteComponent(
    () => import('@/features/workouts'),
    'FinishWorkoutPage',
  ),
});

const trainingRoute = createRoute({
  ...authed,
  path: '/training',
  component: lazyRouteComponent(
    () => import('@/features/workouts'),
    'TrainingPage',
  ),
});

const programsNewRoute = createRoute({
  ...authed,
  path: '/programs/new',
  component: lazyRouteComponent(
    () => import('@/features/templates'),
    'TemplateNewPage',
  ),
});

const programsAddRoute = createRoute({
  ...authed,
  path: '/programs/add',
  validateSearch: validateCatalogSearch,
  component: lazyRouteComponent(
    () => import('@/features/templates'),
    'TemplateExercisePickerPage',
  ),
});

const programEditRoute = createRoute({
  ...authed,
  path: '/programs/$programId/edit',
  component: lazyRouteComponent(
    () => import('@/features/templates'),
    'TemplateEditPage',
  ),
});

const programRoute = createRoute({
  ...authed,
  path: '/programs/$programId',
  component: lazyRouteComponent(
    () => import('@/features/templates'),
    'TemplatePage',
  ),
});

const workoutDetailsRoute = createRoute({
  ...authed,
  path: '/workouts/$workoutId',
  component: lazyRouteComponent(
    () => import('@/features/workouts'),
    'WorkoutDetailsPage',
  ),
});

const socialBlockedRoute = createRoute({
  ...authed,
  path: '/social-blocked',
  component: lazyRouteComponent(
    () => import('@/features/account'),
    'SocialBlockedPage',
  ),
});

const adminRoute = createRoute({
  ...admin,
  path: '/admin',
  component: lazyRouteComponent(
    () => import('@/features/admin'),
    'AdminHomePage',
  ),
});

const adminReportsRoute = createRoute({
  ...admin,
  path: '/admin/reports',
  validateSearch: validateReportsSearch,
  component: lazyRouteComponent(
    () => import('@/features/admin'),
    'ReportsPage',
  ),
});

const adminUsersRoute = createRoute({
  ...admin,
  path: '/admin/users',
  validateSearch: validateUsersSearch,
  component: lazyRouteComponent(() => import('@/features/admin'), 'UsersPage'),
});

const adminUserRoute = createRoute({
  ...admin,
  path: '/admin/users/$userId',
  component: lazyRouteComponent(
    () => import('@/features/admin'),
    'UserDetailsPage',
  ),
});

const adminPostRoute = createRoute({
  ...admin,
  path: '/admin/posts/$postId',
  component: lazyRouteComponent(
    () => import('@/features/admin'),
    'AdminPostPage',
  ),
});

const adminCatalogRoute = createRoute({
  ...admin,
  path: '/admin/exercises',
  validateSearch: validateAdminCatalogSearch,
  component: lazyRouteComponent(
    () => import('@/features/admin'),
    'CatalogPage',
  ),
});

const adminExerciseNewRoute = createRoute({
  ...admin,
  path: '/admin/exercises/new',
  component: lazyRouteComponent(
    () => import('@/features/admin'),
    'CatalogNewPage',
  ),
});

const adminExerciseRoute = createRoute({
  ...admin,
  path: '/admin/exercises/$exerciseId',
  component: lazyRouteComponent(
    () => import('@/features/admin'),
    'CatalogEditPage',
  ),
});

const adminActionsRoute = createRoute({
  ...admin,
  path: '/admin/actions',
  component: lazyRouteComponent(
    () => import('@/features/admin'),
    'ActionsPage',
  ),
});

const signInRoute = createRoute({
  ...guest,
  path: '/sign-in',
  component: lazyRouteComponent(() => import('@/features/auth'), 'SignInPage'),
});

const signUpRoute = createRoute({
  ...guest,
  path: '/sign-up',
  component: lazyRouteComponent(() => import('@/features/auth'), 'SignUpPage'),
});

const verifyEmailRoute = createRoute({
  ...guest,
  path: '/verify-email',
  validateSearch: validateEmailSearch,
  component: lazyRouteComponent(
    () => import('@/features/auth'),
    'VerifyEmailPage',
  ),
});

const forgotPasswordRoute = createRoute({
  ...guest,
  path: '/forgot-password',
  component: lazyRouteComponent(
    () => import('@/features/auth'),
    'ForgotPasswordPage',
  ),
});

const resetPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reset-password',
  validateSearch: validateEmailSearch,
  component: lazyRouteComponent(
    () => import('@/features/auth'),
    'ResetPasswordPage',
  ),
});

const callbackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth/callback',
  loader: ({ context }) => completeSocialSignIn(context.queryClient),
  component: PendingScreen,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  trainingRoute,
  profileRoute,
  userProfileRoute,
  followersRoute,
  followingRoute,
  userWorkoutRoute,
  peopleRoute,
  followRequestsRoute,
  blockedRoute,
  postNewRoute,
  postRoute,
  postCommentsRoute,
  postEditRoute,
  postWorkoutRoute,
  profileEditRoute,
  settingsRoute,
  deleteAccountRoute,
  bodyRoute,
  bodySetupRoute,
  bodyEditRoute,
  goalEditRoute,
  weightRoute,
  nutritionRoute,
  nutritionAddRoute,
  nutritionEditRoute,
  onboardingRoute,
  exercisesRoute,
  exerciseNewRoute,
  exerciseEditRoute,
  exerciseRoute,
  workoutRoute,
  workoutAddRoute,
  workoutFinishRoute,
  workoutDetailsRoute,
  programsNewRoute,
  programsAddRoute,
  programEditRoute,
  programRoute,
  socialBlockedRoute,
  adminRoute,
  adminReportsRoute,
  adminUsersRoute,
  adminUserRoute,
  adminPostRoute,
  adminCatalogRoute,
  adminExerciseNewRoute,
  adminExerciseRoute,
  adminActionsRoute,
  signInRoute,
  signUpRoute,
  verifyEmailRoute,
  forgotPasswordRoute,
  resetPasswordRoute,
  callbackRoute,
]);

export function createAppRouter(
  history?: RouterHistory,
  queryClient: QueryClient = new QueryClient(),
) {
  return createRouter({
    routeTree,
    history,
    context: { queryClient },
    defaultPendingComponent: PendingScreen,
    defaultPreload: 'intent',
    scrollRestoration: true,
  });
}

function handleError(error: unknown): void {
  captureError(error);
  if (hasErrorCode(error, 'ACCOUNT_BLOCKED')) {
    void queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
});
export const router = createAppRouter(undefined, queryClient);

export type AppRouter = ReturnType<typeof createAppRouter>;

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
