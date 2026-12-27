// "Make a backup now" for the screens that offer it (Settings, the home-screen pop-up, the lesson end): runs it and
// says how it went in the learner's language. null = the learner closed the share menu, so there is nothing to say.
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { backupNow } from '../storage/backup';
import { useApp } from './AppContext';

export function useBackup(): () => Promise<{ ok: boolean; msg: string } | null> {
  const { t } = useTranslation();
  const { store, content } = useApp();
  return useCallback(async () => {
    try {
      const how = await backupNow(store, content.version);
      return { ok: true, msg: t(how === 'shared' ? 'settings.backupShared' : 'settings.backupDownloaded') };
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return null;
      return { ok: false, msg: t('settings.backupFailed', { error: (e as Error).message }) };
    }
  }, [store, content, t]);
}
