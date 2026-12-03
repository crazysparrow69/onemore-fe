import { Ban, Ellipsis, Flag, UserMinus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FollowButton,
  type Profile,
  ReportSheet,
  useSocialErrorToast,
  useBlock,
  useRemoveFollower,
} from '@/entities/profile';
import { useSheet } from '@/shared/lib';
import {
  ActionItem,
  ActionList,
  BottomSheet,
  Button,
  ConfirmSheet,
  IconButton,
  Text,
} from '@/shared/ui';

function ProfileActions({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const sheet = useSheet<'actions' | 'block'>();
  const block = useBlock();
  const removeFollower = useRemoveFollower();
  const [reporting, setReporting] = useState(false);

  const changeBlock = (blocked: boolean) => {
    block.mutate(
      { userId: profile.id, blocked },
      {
        onSuccess: () => {
          sheet.close();
        },
        onError: showError,
      },
    );
  };

  const remove = () => {
    sheet.close();
    removeFollower.mutate(profile.id, { onError: showError });
  };

  const report = () => {
    sheet.close();
    setReporting(true);
  };

  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        {profile.blockedByMe ? (
          <Button
            type="button"
            size="control"
            variant="secondary"
            fullWidth
            loading={block.isPending}
            onClick={() => {
              changeBlock(false);
            }}
          >
            {t('social.unblock')}
          </Button>
        ) : (
          <FollowButton userId={profile.id} follow={profile.follow} fullWidth />
        )}
      </div>
      <IconButton
        aria-label={t('profile.menu')}
        onClick={() => {
          sheet.show('actions');
        }}
      >
        <Ellipsis aria-hidden />
      </IconButton>
      <BottomSheet compact {...sheet.bind('actions')} title={t('profile.menu')}>
        <ActionList>
          {profile.followsMe ? (
            <ActionItem icon={UserMinus} onClick={remove}>
              {t('social.removeFollower')}
            </ActionItem>
          ) : null}
          <ActionItem icon={Flag} onClick={report}>
            {t('social.report.action')}
          </ActionItem>
          {profile.blockedByMe ? null : (
            <ActionItem
              icon={Ban}
              destructive
              onClick={() => {
                sheet.show('block');
              }}
            >
              {t('social.block')}
            </ActionItem>
          )}
        </ActionList>
      </BottomSheet>
      <ConfirmSheet
        {...sheet.bind('block')}
        title={t('social.blockTitle', { nickname: profile.nickname })}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('social.block')}
        pending={block.isPending}
        onConfirm={() => {
          changeBlock(true);
        }}
      >
        <Text tone="muted">{t('social.blockHint')}</Text>
      </ConfirmSheet>
      <ReportSheet
        target={reporting ? { targetType: 'user', targetId: profile.id } : null}
        onClose={() => {
          setReporting(false);
        }}
      />
    </div>
  );
}

export { ProfileActions };
