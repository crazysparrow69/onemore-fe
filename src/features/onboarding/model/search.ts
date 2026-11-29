export const ONBOARDING_STEPS = ['profile', 'nutrition', 'done'] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const COUNTED_STEPS = 4;

export interface OnboardingSearch {
  step?: OnboardingStep;
}

export function validateOnboardingSearch(
  search: Record<string, unknown>,
): OnboardingSearch {
  return { step: ONBOARDING_STEPS.find((step) => step === search.step) };
}
