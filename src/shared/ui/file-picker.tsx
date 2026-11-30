import { useImperativeHandle, useRef, type Ref, type ChangeEvent } from 'react';

export interface FilePickerHandle {
  open: () => void;
}

function FilePicker({
  ref,
  accept = 'image/*',
  onPick,
}: {
  ref?: Ref<FilePickerHandle>;
  accept?: string;
  onPick: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        input.current?.click();
      },
    }),
    [],
  );

  const handleChange = (
    event: ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      onPick(file);
    }
  };

  return (
    <input
      ref={input}
      type="file"
      accept={accept}
      hidden
      data-slot="file-picker"
      onChange={handleChange}
    />
  );
}

export { FilePicker };
