import { describe, expect, it } from 'vitest';
import {
  EMPTY_POST,
  isEmptyPost,
  toPostInput,
} from '@/features/posts/model/post-form';

describe('post form', () => {
  it('treats blank text without photos and workout as empty', () => {
    expect(isEmptyPost(toPostInput({ ...EMPTY_POST, text: '  \n ' }))).toBe(
      true,
    );
  });

  it('sends the photos of the post in their order, not those of the workout', () => {
    const input = toPostInput({
      text: ' hi ',
      photos: [
        { id: 'own', key: 'k/own' },
        { id: 'w1', key: 'k/w1' },
      ],
      workout: {
        id: 'workout-1',
        name: 'Chest',
        photos: [
          { id: 'w1', key: 'k/w1' },
          { id: 'w2', key: 'k/w2' },
        ],
      },
    });
    expect(input).toEqual({
      text: 'hi',
      workoutId: 'workout-1',
      mediaIds: ['own', 'w1'],
    });
    expect(isEmptyPost(input)).toBe(false);
  });
});
