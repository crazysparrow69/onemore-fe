import { useNavigate } from '@tanstack/react-router';
import { Ellipsis, Flag, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDeletePost } from '@/entities/post/api/use-posts';
import type { Post } from '@/entities/post/api/posts.service';
import { ReportSheet, useSocialErrorToast } from '@/entities/profile';
import { toast, useSheet } from '@/shared/lib';
import {
  ActionItem,
  ActionList,
  BottomSheet,
  ConfirmSheet,
  IconButton,
  Text,
} from '@/shared/ui';

function PostMenu({ post, onDeleted }: { post: Post; onDeleted?: () => void }) {
  const { t } = useTranslation();
  const showError = useSocialErrorToast();
  const navigate = useNavigate();
  const sheet = useSheet<'actions' | 'delete'>();
  const remove = useDeletePost(post.id);
  const [reporting, setReporting] = useState(false);

  const confirmDelete = () => {
    remove.mutate(undefined, {
      onSuccess: () => {
        sheet.close();
        toast.success(t('posts.deleted'));
        onDeleted?.();
      },
      onError: showError,
    });
  };

  const edit = () => {
    sheet.close();
    void navigate({ to: '/posts/$postId/edit', params: { postId: post.id } });
  };

  const report = () => {
    sheet.close();
    setReporting(true);
  };

  return (
    <>
      <IconButton
        aria-label={t('posts.menu')}
        className="bg-transparent"
        onClick={() => {
          sheet.show('actions');
        }}
      >
        <Ellipsis aria-hidden />
      </IconButton>
      <BottomSheet compact {...sheet.bind('actions')} title={t('posts.menu')}>
        <ActionList>
          {post.isMine ? (
            <>
              <ActionItem icon={Pencil} onClick={edit}>
                {t('posts.edit')}
              </ActionItem>
              <ActionItem
                icon={Trash2}
                destructive
                onClick={() => {
                  sheet.show('delete');
                }}
              >
                {t('posts.delete')}
              </ActionItem>
            </>
          ) : (
            <ActionItem icon={Flag} onClick={report}>
              {t('social.report.action')}
            </ActionItem>
          )}
        </ActionList>
      </BottomSheet>
      <ConfirmSheet
        {...sheet.bind('delete')}
        title={t('posts.deleteTitle')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('posts.delete')}
        pending={remove.isPending}
        onConfirm={confirmDelete}
      >
        <Text tone="muted">{t('posts.deleteHint')}</Text>
      </ConfirmSheet>
      <ReportSheet
        target={reporting ? { targetType: 'post', targetId: post.id } : null}
        onClose={() => {
          setReporting(false);
        }}
      />
    </>
  );
}

export { PostMenu };
