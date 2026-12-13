// "Spara på hemskärmen" (Edvard, 2026-12-13). Once, on Lektioner after L001 is finished, and only when the app runs in a
// browser tab (not opened from the home screen): a notice slides down, stays 8 s and slides out. Its "Så gör du" button
// opens a pop-up with the steps for this phone.
// Why: iPhone Safari deletes a site's stored data after about 7 days without a visit unless the app is on the home screen,
// and an installed app is more likely to get persistent storage on Android.
// iPhone catch: a home-screen app has its own storage, separate from Safari, so the steps start with a backup and end
// with reading it in. On Android the installed app shares Chrome's storage, so progress follows by itself.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { backupNow } from '../storage/backup';

export const HINT_KEY = 'homeHintShown';
export const SHOW_MS = 8000;
const SLIDE_MS = 400;   // matches the slide animation in style.css

/** True when the app was opened from the home screen (an installed PWA), not in a browser tab. */
export function isStandalone(): boolean {
  return window.matchMedia?.('(display-mode: standalone)').matches === true
    || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function phoneKind(): 'ios' | 'android' | 'other' {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'other';
}

export function HomeScreenHint() {
  const { t } = useTranslation();
  const { state, store } = useApp();
  const [phase, setPhase] = useState<'hidden' | 'in' | 'out'>('hidden');
  const [help, setHelp] = useState(false);
  const done = state.lessons.get('L001')?.finished ?? false;

  useEffect(() => {
    if (!done || isStandalone()) return;
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    void store.get(HINT_KEY).then(async seen => {
      if (!alive || seen) return;
      await store.set(HINT_KEY, new Date().toISOString());   // shown once, even if the learner leaves the screen at once
      if (!alive) return;
      setPhase('in');
      timers.push(setTimeout(() => setPhase('out'), SHOW_MS));
      timers.push(setTimeout(() => setPhase('hidden'), SHOW_MS + SLIDE_MS));
    });
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, [done, store]);

  return (
    <>
      {phase !== 'hidden' && (
        <div className={`homehint ${phase}`} role="status">
          <p>{t('home.notice')}</p>
          <button type="button" className="accent" onClick={() => { setPhase('hidden'); setHelp(true); }}>{t('home.how')}</button>
        </div>
      )}
      {help && <HomeScreenHelp onClose={() => setHelp(false)} />}
    </>
  );
}

/** The pop-up: the steps for this phone (both lists on a computer), and a close button (Escape also closes). */
export function HomeScreenHelp({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const { store, content } = useApp();
  const [msg, setMsg] = useState('');
  const closeRef = useRef<HTMLButtonElement>(null);
  const kind = phoneKind();
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const backup = async () => {
    try {
      const how = await backupNow(store, content.version);
      setMsg(how === 'shared' ? t('settings.backupShared') : t('settings.backupDownloaded'));
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return;   // the learner closed the share menu
      setMsg(t('settings.backupFailed', { error: (e as Error).message }));
    }
  };

  const ios = (
    <>
      {kind === 'other' && <h3>{t('home.iosTitle')}</h3>}
      <ol>
        <li>{t('home.ios1')} <button type="button" className="small" onClick={() => void backup()}>{t('settings.backupNow')}</button></li>
        <li>{t('home.ios2')}</li>
        <li>{t('home.ios3')}</li>
        <li>{t('home.ios4')}</li>
      </ol>
      {msg && <p className="muted" role="status">{msg}</p>}
    </>
  );
  const android = (
    <>
      {kind === 'other' && <h3>{t('home.androidTitle')}</h3>}
      <ol>
        <li>{t('home.android1')}</li>
        <li>{t('home.android2')}</li>
        <li>{t('home.android3')}</li>
      </ol>
    </>
  );
  return (
    <div className="modal-back">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="homehelp-title">
        <h2 id="homehelp-title">{t('home.title')}</h2>
        {kind !== 'android' && ios}
        {kind !== 'ios' && android}
        <button type="button" className="primary" ref={closeRef} onClick={onClose}>{t('home.close')}</button>
      </div>
    </div>
  );
}
