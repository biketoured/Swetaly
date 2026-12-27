// Shown when a screen's files can't be read (for instance no connection the very first time, before the app is saved offline).
import { useTranslation } from 'react-i18next';
import { TopBar } from './parts';

export function ScreenMissing({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  return (
    <main>
      <TopBar title="" onLeave={onBack} />
      <p role="alert">{t('common.loadFailed')}</p>
      <button type="button" onClick={() => location.reload()}>{t('common.tryAgain')}</button>
    </main>
  );
}
