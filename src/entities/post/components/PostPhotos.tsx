import { useState, type UIEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { mediaUrl, type Photo } from '@/entities/media';
import { Text } from '@/shared/ui';

const TALLEST_RATIO = 0.8;
const WIDEST_RATIO = 1.91;

function ratioOf(photo: Photo | undefined): number {
  if (!photo?.width || !photo.height) {
    return 1;
  }
  return Math.min(
    WIDEST_RATIO,
    Math.max(TALLEST_RATIO, photo.width / photo.height),
  );
}

function PostPhotos({ photos }: { photos: readonly Photo[] }) {
  const { t } = useTranslation();
  const [current, setCurrent] = useState(0);

  const trackPosition = (event: UIEvent<HTMLUListElement>) => {
    const { scrollLeft, clientWidth } = event.currentTarget;
    if (clientWidth > 0) {
      setCurrent(Math.round(scrollLeft / clientWidth));
    }
  };

  const slides = photos.map((photo, index) => (
    <li key={photo.id} className="size-full shrink-0 snap-center">
      <img
        src={mediaUrl(photo.key, 'post_photo')}
        alt={t('posts.photoAlt', { number: index + 1, total: photos.length })}
        loading="lazy"
        crossOrigin="anonymous"
        className="size-full object-cover"
      />
    </li>
  ));

  return (
    <div className="relative">
      <ul
        className="flex w-full snap-x snap-mandatory overflow-x-auto rounded-lg bg-secondary [scrollbar-width:none]"
        style={{ aspectRatio: ratioOf(photos[0]) }}
        onScroll={trackPosition}
      >
        {slides}
      </ul>
      {photos.length > 1 ? (
        <Text
          as="span"
          size="xs"
          numeric
          className="absolute top-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-white"
        >
          {current + 1}/{photos.length}
        </Text>
      ) : null}
    </div>
  );
}

export { PostPhotos };
