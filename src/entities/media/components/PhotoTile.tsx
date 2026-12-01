import { mediaUrl } from '@/entities/media/model/media-url';
import type { EditablePhoto } from '@/entities/media/model/photo';
import { Button } from '@/shared/ui';

function PhotoTile({
  photo,
  label,
  disabled,
  onSelect,
}: {
  photo: EditablePhoto;
  label: string;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <Button
      type="button"
      variant="bare"
      size="none"
      aria-label={label}
      disabled={disabled}
      className="aspect-square h-auto w-full overflow-hidden rounded-lg bg-secondary"
      onClick={onSelect}
    >
      <img
        src={photo.previewUrl ?? mediaUrl(photo.key, 'post_thumb')}
        alt=""
        crossOrigin="anonymous"
        className="size-full object-cover"
      />
    </Button>
  );
}

export { PhotoTile };
