import { Link } from '@tanstack/react-router';
import { Dumbbell, Search, SquarePen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FeedList } from '@/entities/post';
import { NicknameRequired, SocialBlockedNotice } from '@/entities/profile';
import { useCurrentUser } from '@/entities/user';
import { TodayNutritionCard } from '@/features/nutrition/components/TodayNutritionCard';
import { Button, Card, IconButton, Text } from '@/shared/ui';

export function HomePage() {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const blocked = Boolean(user.data?.blockedAt);

  return (
    <main className="flex flex-1 flex-col gap-5 px-4 pt-4 pb-8">
      <header className="flex items-center justify-between gap-3">
        <Text as="h1" size="2xl" weight="semibold" className="min-w-0 truncate">
          {user.data?.name
            ? t('home.greeting', { name: user.data.name })
            : t('home.title')}
        </Text>
        {blocked ? null : (
          <div className="flex items-center gap-2">
            <IconButton asChild aria-label={t('people.title')}>
              <Link to="/people">
                <Search aria-hidden />
              </Link>
            </IconButton>
            <IconButton asChild aria-label={t('posts.new')}>
              <Link to="/posts/new">
                <SquarePen aria-hidden />
              </Link>
            </IconButton>
          </div>
        )}
      </header>

      <TodayNutritionCard />

      <Button asChild variant="secondary">
        <Link to="/training">
          <Dumbbell className="size-5" aria-hidden />
          {t('home.toTraining')}
        </Link>
      </Button>

      {user.data && !user.data.nickname && !blocked ? (
        <NicknameRequired />
      ) : null}

      {blocked ? (
        <SocialBlockedNotice reason={user.data?.blockReason ?? null} />
      ) : (
        <section className="flex flex-col gap-3">
          <Text as="h2" size="lg" weight="semibold">
            {t('home.feed')}
          </Text>
          <FeedList
            empty={
              <Card className="items-start">
                <div className="flex flex-col gap-1">
                  <Text weight="medium">{t('home.emptyTitle')}</Text>
                  <Text size="sm" tone="muted">
                    {t('home.emptyHint')}
                  </Text>
                </div>
                <Button asChild>
                  <Link to="/people">{t('home.findPeople')}</Link>
                </Button>
              </Card>
            }
          />
        </section>
      )}
    </main>
  );
}
