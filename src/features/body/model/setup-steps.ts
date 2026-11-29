export const STEP_TITLES = [
  'body.stepBody',
  'body.stepGoal',
  'body.stepWeight',
] as const;

export const SETUP_STEPS = STEP_TITLES.length;

export interface SetupStep {
  number: number;
  title: string;
}
