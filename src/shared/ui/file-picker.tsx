import { useImperativeHandle, useRef, type Ref, type ChangeEvent } from 'react';

export interface FilePickerHandle {
  open: () => void;
}

function FilePicker({
  ref,
  accept = 'image/*',
  multiple = false,
  onPick,
}: {
  ref?: Ref<FilePickerHandle>;
  accept?: string;
  multiple?: boolean;
  onPick: (file: File, rest: File[]) => void;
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
    const [file, ...rest] = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (file) {
      onPick(file, rest);
    }
  };

  return (
    <input
      ref={input}
      type="file"
      accept={accept}
      multiple={multiple}
      hidden
      data-slot="file-picker"
      onChange={handleChange}
    />
  );
}

export { FilePicker };
