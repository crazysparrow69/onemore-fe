import { describe, expect, it } from 'vitest';
import type { CurrentUser } from '@/entities/user/api/current-user.service';
import {
  profilePatch,
  profileValues,
} from '@/features/onboarding/model/profile-form';

const user: CurrentUser = {
  id: 'user-1',
  email: 'a@b.co',
  name: null,
  nickname: null,
  role: 'user',
  language: 'en',
  units: 'kg',
  timeZone: 'Europe/Kyiv',
  avatar: null,
  bio: null,
  profileVisibility: 'public',
  workoutsVisibility: 'followers',
  onboardedAt: null,
  blockedAt: null,
  blockReason: null,
  createdAt: '2026-11-28T10:00:00.000Z',
};

describe('profilePatch', () => {
  it('is empty when nothing changed', () => {
    expect(profilePatch(user, profileValues(user))).toEqual({});
  });

  it('sends only the changed fields', () => {
    expect(
      profilePatch(user, {
        ...profileValues(user),
        name: 'Ada',
        units: 'lb',
      }),
    ).toEqual({ name: 'Ada', units: 'lb' });
  });

  it('clears the name when it is emptied', () => {
    expect(profilePatch({ ...user, name: 'Ada' }, profileValues(user))).toEqual(
      { name: null },
    );
  });
});
