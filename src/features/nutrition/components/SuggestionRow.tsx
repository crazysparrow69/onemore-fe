import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Suggestion } from '@/entities/nutrition/model/diary';
import type { Units } from '@/entities/user/api/current-user.service';
import { foodDetails, kcalLabel } from '@/features/nutrition/model/food-labels';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { Text } from '@/shared/ui/text';

function SuggestionRow({
  suggestion,
  units,
  onPick,
  onQuickAdd,
}: {
  suggestion: Suggestion;
  units: Units;
  onPick: (suggestion: Suggestion) => void;
  onQuickAdd: (suggestion: Suggestion) => void;
}) {
  const { t, i18n } = useTranslation();
  const details = [
    kcalLabel(t, suggestion.caloriesKcal, i18n.language),
    foodDetails(suggestion, units, t, i18n.language),
  ]
    .filter((part) => part.length > 0)
    .join(' · ');

  return (
    <li className="flex items-center gap-2">
      <Button
        type="button"
        variant="row"
        size="row"
        className="mr-0 w-auto min-w-0 flex-1 flex-col items-start gap-0"
        onClick={() => {
          onPick(suggestion);
        }}
      >
        <Text as="span" className="max-w-full truncate">
          {suggestion.name}
        </Text>
        <Text as="span" size="sm" tone="muted" className="max-w-full truncate">
          {details}
        </Text>
      </Button>
      <IconButton
        aria-label={t('nutrition.add.quickAdd', { name: suggestion.name })}
        onClick={() => {
          onQuickAdd(suggestion);
        }}
      >
        <Plus aria-hidden />
      </IconButton>
    </li>
  );
}

export { SuggestionRow };
