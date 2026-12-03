import { Button, Text } from '@/shared/ui';

interface Chip {
  id: string;
  label: string;
}

function ChipGroup({
  label,
  chips,
  selected,
  error,
  onToggle,
}: {
  label: string;
  chips: readonly Chip[];
  selected: readonly string[];
  error?: string;
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <Text as="span" size="sm" tone="muted">
        {label}
      </Text>
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <Button
            key={chip.id}
            type="button"
            variant="option"
            size="chip"
            aria-pressed={selected.includes(chip.id)}
            onClick={() => {
              onToggle(chip.id);
            }}
          >
            {chip.label}
          </Button>
        ))}
      </div>
      {error ? (
        <Text size="sm" tone="danger">
          {error}
        </Text>
      ) : null}
    </fieldset>
  );
}

export { ChipGroup };
