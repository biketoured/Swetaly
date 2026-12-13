// Routing by URL hash (works offline and from a file host, no server rules needed):
//   #/            Lektioner          #/lesson/L001   a lesson
//   #/ordlista    Ordlista           #/word/w-caffe  a word
//   #/dojo        the dojo           #/settings      Inställningar
//   #/grammar     the grammar dojo   #/write         the writing dojo
// Main menu (merged 2026-12-09): Lektioner, Ordlista; Inställningar behind a gear. Later: Ordspel, Grammatik, Uttal.
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppProvider, useApp } from './AppContext';
import { LessonsScreen } from './LessonsScreen';
import { LessonRunner } from './LessonRunner';
import { OrdlistaScreen } from './OrdlistaScreen';
import { WordScreen } from './WordScreen';
import { DojoScreen } from './DojoScreen';
import { GrammarDojoScreen } from './GrammarDojoScreen';
import { WriteDojoScreen } from './WriteDojoScreen';
import { SettingsScreen } from './SettingsScreen';
import { TapProvider } from './TapBar';
import { HomeScreenHint } from './HomeScreenHint';
import { openLessons } from '../engine/queues';
import { setSpeechRate, stopSpeech } from './speech';

/** The address bar's hash; or, inside a design-page frame (`local`), a hash of its own that never touches the page. */
function useHash(local?: string): [string, (h: string) => void] {
  const [hash, setHash] = useState(() => local ?? (location.hash || '#/'));
  useEffect(() => {
    if (local !== undefined) return;
    const on = () => setHash(location.hash || '#/');
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, [local]);
  return [hash, local !== undefined ? setHash : (h: string) => { location.hash = h; }];
}

/** Warns on every screen when answers aren't being saved (Edvard, 2026-12-11). */
function SaveBanner() {
  const { t } = useTranslation();
  const { unsaved, retrySave, memoryOnly } = useApp();
  if (!unsaved && !memoryOnly) return null;
  return (
    <div className="savebanner" role="alert">
      {unsaved ? <>{t('save.failed', { n: unsaved })} <button type="button" className="small" onClick={() => void retrySave()}>{t('save.retry')}</button></> : t('save.memoryOnly')}
    </div>
  );
}

export function Screens({ startHash }: { startHash?: string } = {}) {
  const { t } = useTranslation();
  const { content, state, settings } = useApp();
  const [hash, go] = useHash(startHash);
  const back = (fallback: string) => startHash === undefined && history.length > 1 ? history.back() : go(fallback);
  const [runKey, setRunKey] = useState(0);
  useEffect(() => { setSpeechRate(settings.speechRate); }, [settings.speechRate]);
  // Stop speech on every route change: hash is the trigger, not an input.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { stopSpeech(); }, [hash]);
  const [, route, arg, sub] = hash.split('/');

  let screen;
  let nav = true;
  let lessonsScreen = false;
  if (route === 'lesson' && arg) {
    const L = content.lessons.find(l => l.id === arg);
    if (L && openLessons(content, state).has(L.id)) {
      nav = false;
      screen = <LessonRunner key={`${L.id}-${runKey}`} lesson={L} startAt={sub} onLeave={() => go('#/')} onRetry={() => setRunKey(k => k + 1)} />;
    } else screen = <main><p>{t('lessons.notOpen')}</p><button type="button" onClick={() => go('#/')}>{t('lesson.toLessons')}</button></main>;
  } else if (route === 'ordlista') screen = <OrdlistaScreen go={go} />;
  else if (route === 'word' && arg) { nav = false; screen = <WordScreen key={arg} wordId={arg} onBack={() => go('#/ordlista')} />; }
  else if (route === 'dojo') { nav = false; screen = <DojoScreen onBack={() => back('#/ordlista')} />; }
  else if (route === 'grammar') { nav = false; screen = <GrammarDojoScreen onBack={() => back('#/')} />; }
  else if (route === 'write') { nav = false; screen = <WriteDojoScreen onBack={() => back('#/')} />; }
  else if (route === 'settings') { nav = false; screen = <SettingsScreen onBack={() => go('#/')} />; }
  else { lessonsScreen = true; screen = <LessonsScreen go={go} />; }

  const tab = route === 'ordlista' ? 'words' : 'lessons';
  return (
    <TapProvider resetKey={hash}>
      <SaveBanner />
      {nav && (
        <header className="apphead">
          <span className="brand">Hippolangus</span>
          <button type="button" className="small gear" aria-label={t('nav.settings')} onClick={() => go('#/settings')}>⚙</button>
        </header>
      )}
      {screen}
      {lessonsScreen && startHash === undefined && <HomeScreenHint />}
      {nav && (
        <nav className="mainnav" aria-label={t('nav.main')}>
          <button type="button" className={tab === 'lessons' ? 'on' : ''} aria-current={tab === 'lessons' ? 'page' : undefined} onClick={() => go('#/')}>{t('nav.lessons')}</button>
          <button type="button" className={tab === 'words' ? 'on' : ''} aria-current={tab === 'words' ? 'page' : undefined} onClick={() => go('#/ordlista')}>{t('nav.words')}</button>
        </nav>
      )}
    </TapProvider>
  );
}

export function App(props: Parameters<typeof AppProvider>[0] extends infer P ? Omit<P & object, 'children'> : never) {
  return <AppProvider {...props}><Screens /></AppProvider>;
}
