import { Link } from '@tanstack/react-router';
import { Dumbbell, Scale } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui';

function OwnShortcuts() {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 gap-3">
      <Button
        asChild
        variant="card"
        size="auto"
        className="justify-start gap-3 py-4 whitespace-normal"
      >
        <Link to="/exercises">
          <Dumbbell className="size-6" aria-hidden />
          {t('profile.exercises')}
        </Link>
      </Button>
      <Button
        asChild
        variant="card"
        size="auto"
        className="justify-start gap-3 py-4 whitespace-normal"
      >
        <Link to="/body">
          <Scale className="size-6" aria-hidden />
          {t('body.title')}
        </Link>
      </Button>
    </div>
  );
}

export { OwnShortcuts };
