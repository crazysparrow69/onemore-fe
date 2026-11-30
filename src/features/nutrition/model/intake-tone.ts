import type { GoalType } from '@/entities/body';

export type IntakeTone = 'progress' | 'done' | 'warning' | 'danger';

const DONE_FROM_PERCENT = 95;
const SLIGHT_OVER_PERCENT = 105;
const GAIN_OVER_PERCENT = 110;
const MACRO_OVER_PERCENT = 110;

function above(eaten: number, target: number, percent: number): boolean {
  return eaten * 100 > target * percent;
}

export function caloriesTone(
  eaten: number,
  target: number,
  goal: GoalType | undefined,
): IntakeTone {
  if (eaten * 100 < target * DONE_FROM_PERCENT) {
    return 'progress';
  }
  if (goal === 'gain') {
    return above(eaten, target, GAIN_OVER_PERCENT) ? 'warning' : 'done';
  }
  if (eaten <= target) {
    return 'done';
  }
  return above(eaten, target, SLIGHT_OVER_PERCENT) ? 'danger' : 'warning';
}

export function proteinTone(eaten: number, target: number): IntakeTone {
  return eaten >= target ? 'done' : 'progress';
}

export function limitTone(eaten: number, target: number): IntakeTone {
  return above(eaten, target, MACRO_OVER_PERCENT) ? 'warning' : 'progress';
}

export const TEXT_TONES = {
  progress: 'accent',
  done: 'success',
  warning: 'warning',
  danger: 'danger',
} as const satisfies Record<IntakeTone, string>;
