import type { z } from 'zod';
import type {
  CurrentUser,
  UserPatch,
} from '@/entities/user/api/current-user.service';
import { profileSchema, settingsSchema } from '@/features/account/model/schema';

export const onboardingProfileSchema = profileSchema
  .pick({ name: true })
  .extend(settingsSchema.shape);

export type OnboardingProfileValues = z.infer<typeof onboardingProfileSchema>;

export function profileValues(user: CurrentUser): OnboardingProfileValues {
  return {
    name: user.name ?? '',
    language: user.language,
    units: user.units,
    timeZone: user.timeZone,
  };
}

export function profilePatch(
  user: CurrentUser,
  values: OnboardingProfileValues,
): UserPatch {
  const patch: UserPatch = {};
  const name = values.name === '' ? null : values.name;
  if (name !== user.name) {
    patch.name = name;
  }
  if (values.language !== user.language) {
    patch.language = values.language;
  }
  if (values.units !== user.units) {
    patch.units = values.units;
  }
  if (values.timeZone !== user.timeZone) {
    patch.timeZone = values.timeZone;
  }
  return patch;
}
