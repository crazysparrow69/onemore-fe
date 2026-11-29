import { Link } from '@tanstack/react-router';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DayHistorySheet } from '@/features/nutrition/components/DayHistorySheet';
import { dayTitle } from '@/features/nutrition/model/day-title';
import { diarySearch } from '@/features/nutrition/model/search';
import { shiftLocalDate } from '@/shared/lib/local-date';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { Text } from '@/shared/ui/text';

function DayNav({ date, today }: { date: string; today: string }) {
  const { t, i18n } = useTranslation();
  const previous = shiftLocalDate(date, -1);
  const next = shiftLocalDate(date, 1);
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <header className="flex items-center gap-2">
      <Text as="h1" size="2xl" weight="semibold" className="min-w-0 flex-1">
        <Button
          type="button"
          variant="bare"
          size="none"
          aria-haspopup="dialog"
          className="max-w-full justify-start gap-1 rounded-md text-2xl font-semibold"
          onClick={() => {
            setHistoryOpen(true);
          }}
        >
          <span className="truncate">
            {dayTitle(t, date, today, i18n.language)}
          </span>
          <ChevronDown className="size-5 text-muted-foreground" aria-hidden />
        </Button>
      </Text>
      {date === today ? null : (
        <Button asChild variant="ghost" size="sm" className="text-primary">
          <Link to="/nutrition">{t('nutrition.toToday')}</Link>
        </Button>
      )}
      <IconButton asChild aria-label={t('nutrition.prevDay')}>
        <Link to="/nutrition" search={diarySearch(previous, today)}>
          <ChevronLeft aria-hidden />
        </Link>
      </IconButton>
      {next > today ? (
        <IconButton disabled aria-label={t('nutrition.nextDay')}>
          <ChevronRight aria-hidden />
        </IconButton>
      ) : (
        <IconButton asChild aria-label={t('nutrition.nextDay')}>
          <Link to="/nutrition" search={diarySearch(next, today)}>
            <ChevronRight aria-hidden />
          </Link>
        </IconButton>
      )}
      <DayHistorySheet
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        date={date}
        today={today}
      />
    </header>
  );
}

export { DayNav };
