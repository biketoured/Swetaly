// Shown when the map's files can't be read (for instance no connection the very first time, before the app is saved offline).
import { useTranslation } from 'react-i18next';
import { TopBar } from './parts';

export function MapMissing({ onBack }: { go: (hash: string) => void; onBack: () => void }) {
  const { t } = useTranslation();
  return (
    <main>
      <TopBar title={t('home.map')} onLeave={onBack} />
      <p role="alert">{t('map.failed')}</p>
      <button type="button" onClick={() => location.reload()}>{t('map.reload')}</button>
    </main>
  );
}
