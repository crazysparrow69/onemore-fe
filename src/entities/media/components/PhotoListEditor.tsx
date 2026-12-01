import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Trash2,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PhotoTile } from '@/entities/media/components/PhotoTile';
import { type EditablePhoto, MAX_PHOTOS } from '@/entities/media/model/photo';
import {
  ActionItem,
  ActionList,
  BottomSheet,
  Button,
  FilePicker,
  type FilePickerHandle,
  Text,
} from '@/shared/ui';

function PhotoListEditor({
  photos,
  pending,
  progress,
  disabled = false,
  onAdd,
  onRemove,
  onMove,
}: {
  photos: readonly EditablePhoto[];
  pending: number;
  progress: number;
  disabled?: boolean;
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
}) {
  const { t } = useTranslation();
  const picker = useRef<FilePickerHandle>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const index = photos.findIndex((photo) => photo.id === selected);
  const full = photos.length + pending >= MAX_PHOTOS;

  const move = (direction: -1 | 1) => {
    if (selected) {
      onMove(selected, direction);
    }
    setSelected(null);
  };

  const remove = () => {
    if (selected) {
      onRemove(selected);
    }
    setSelected(null);
  };

  const closeSheet = (open: boolean) => {
    if (!open) {
      setSelected(null);
    }
  };

  const tiles = photos.map((photo, position) => (
    <li key={photo.id}>
      <PhotoTile
        photo={photo}
        label={t('media.photos.actions', { number: position + 1 })}
        disabled={disabled}
        onSelect={() => {
          setSelected(photo.id);
        }}
      />
    </li>
  ));

  return (
    <div className="flex flex-col gap-2">
      <FilePicker
        ref={picker}
        multiple
        onPick={(file, rest) => {
          onAdd([file, ...rest]);
        }}
      />
      {photos.length > 0 || pending > 0 ? (
        <ul className="grid grid-cols-3 gap-2">
          {tiles}
          {pending > 0 ? (
            <li
              role="status"
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg bg-secondary"
            >
              <Loader2 className="size-6 animate-spin" aria-hidden />
              <Text as="span" size="xs" tone="muted">
                {Math.round(progress * 100)}%
              </Text>
            </li>
          ) : null}
        </ul>
      ) : null}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="self-start"
        disabled={disabled || full || pending > 0}
        onClick={() => {
          picker.current?.open();
        }}
      >
        <ImagePlus className="size-4" aria-hidden />
        {t('media.photo.add')}
      </Button>
      <BottomSheet
        compact
        open={index !== -1}
        onOpenChange={closeSheet}
        title={t('media.photo.title')}
      >
        <ActionList>
          <ActionItem
            icon={ArrowLeft}
            disabled={index <= 0}
            onClick={() => {
              move(-1);
            }}
          >
            {t('media.photos.moveEarlier')}
          </ActionItem>
          <ActionItem
            icon={ArrowRight}
            disabled={index >= photos.length - 1}
            onClick={() => {
              move(1);
            }}
          >
            {t('media.photos.moveLater')}
          </ActionItem>
          <ActionItem icon={Trash2} destructive onClick={remove}>
            {t('media.photo.remove')}
          </ActionItem>
        </ActionList>
      </BottomSheet>
    </div>
  );
}

export { PhotoListEditor };
