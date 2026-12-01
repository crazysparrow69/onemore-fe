import { describe, expect, it } from 'vitest';
import { appendPhotos, replacePhotos } from '@/entities/media/model/photo-list';

const photo = (id: string) => ({ id, key: `k/${id}` });
const ids = (list: { id: string }[]) => list.map((item) => item.id);

describe('photo list', () => {
  it('does not add a photo twice and stops at ten', () => {
    expect(ids(appendPhotos([photo('a')], [photo('a'), photo('b')]))).toEqual([
      'a',
      'b',
    ]);
    const many = Array.from({ length: 12 }, (_, index) => photo(String(index)));
    expect(appendPhotos([], many)).toHaveLength(10);
  });

  it('swaps the photos of the previous workout and keeps the own ones', () => {
    const result = replacePhotos(
      [photo('w1'), photo('own')],
      [photo('w1'), photo('w1-removed')],
      [photo('w2')],
    );
    expect(ids(result)).toEqual(['own', 'w2']);
  });
});
