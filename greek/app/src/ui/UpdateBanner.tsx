// "A new version is ready" — shown only on the Lektioner screen, so an update never interrupts a lesson
// (panel G12: updates only between lessons).
import { useTranslation } from 'react-i18next';
import { useSyncExternalStore } from 'react';
import { updateAvailable, subscribeUpdate, applyUpdate } from '../pwa';

export function UpdateBanner() {
  const { t } = useTranslation();
  const ready = useSyncExternalStore(subscribeUpdate, updateAvailable, () => false);
  if (!ready) return null;
  return (
    <div className="infobox" role="status">
      {t('update.ready')} <button type="button" className="link" onClick={() => void applyUpdate()}>{t('update.apply')}</button>
    </div>
  );
}
