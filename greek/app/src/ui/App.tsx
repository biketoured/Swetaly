// Routing by URL hash (works offline and from a file host, no server rules needed):
//   #/            the main page      #/lesson/L001   a lesson
//   #/ordlista    Ordlista           #/word/w-ploio  a word
//   #/dojos       the Dojo page      #/dojo          the word dojo
//   #/grammar     the grammar dojo   #/write         the writing dojo
//   #/arkiv       Arkiv              #/arkiv/L001    a lesson's story to re-read
//   #/uttal       the Uttalsdojo     #/uttal/U01     a sound lesson
//   #/skepp       the ship           #/skepp/oar     all islands      #/skepp/last   the cargo
//   #/karta       the map            #/karta/kea     an island on it  #/karta/skepp  where the ship is
//   #/arkiv/L001/karta   a story opened from the map: back returns there
//   #/settings    Inställningar
// The main page (Edvard, 2026-12-14) replaced the bottom menu: every other screen has a back arrow.
import { lazy, Suspense, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { AppProvider, useApp } from './AppContext';
import { HomeScreen, DojosScreen } from './HomeScreen';
import { ArkivScreen, ArkivReader } from './ArkivScreen';
import { LessonRunner } from './LessonRunner';
import { OrdlistaScreen } from './OrdlistaScreen';
import { WordScreen } from './WordScreen';
import { DojoScreen } from './DojoScreen';
import { GrammarDojoScreen } from './GrammarDojoScreen';
import { WriteDojoScreen } from './WriteDojoScreen';
import { SettingsScreen } from './SettingsScreen';
import { UttalRunner, UttalScreen } from './UttalScreen';
import { openUttal } from '../engine/uttal';
import { TapProvider } from './TapBar';
import { HomeScreenHint } from './HomeScreenHint';
import { openLessons } from '../engine/queues';
import { setSpeechRate, stopSpeech } from './speech';
import { closeBook, openBook, setBookInfo, standInPicture } from './book';
import { ScreenMissing } from './ScreenMissing';
import { useArrival } from './ship/useArrival';

// The ship, the islands and the map carry over a megabyte of drawings, so they load when first opened (kept offline as the rest).
const missing = () => ({ default: ScreenMissing });
const ShipScreen = lazy(() => import('./ship/ShipScreen').catch(missing));
const IslandsScreen = lazy(() => import('./ship/IslandsScreen').catch(missing));
const MapScreen = lazy(() => import('./map/MapScreen').catch(missing));
/** no card if it can't load: the arrival is logged, so the island is there next time */
const IslandCard = lazy(() => import('./ship/IslandCard').catch(() => ({ default: () => null })));

/** How deep a screen sits: going deeper slides the new screen in from the right, going back from the left. */
export function depth(hash: string): number {
  const [, route = '', arg] = hash.split('/');
  if (!route) return 0;
  if (route === 'dojo' || route === 'grammar' || route === 'write' || route === 'word') return 2;
  if (route === 'uttal') return arg ? 3 : 2;
  return arg ? 2 : 1;
}

/** A screen change slides softly (0.25 s; Edvard, 2026-12-17) where the browser has view transitions (Chrome and
 *  Android since 2023, Safari 18); elsewhere it is a cut, as before. The look is in style.css under "Screen changes".
 *  Opening or leaving a lesson goes through the book instead (book.ts, 2026-12-20). */
function changeScreen(from: string, to: string, set: () => void): void {
  const doc = document as Document & { startViewTransition?: (f: () => void) => unknown };
  const lesson = (h: string) => h.startsWith('#/lesson/');
  if (lesson(to) && !lesson(from)) { void openBook(to.split('/')[2] ?? '', from, set); return; }
  if (lesson(from) && !lesson(to)) { void closeBook(set); return; }
  if (!doc.startViewTransition || lesson(from)) { set(); return; }
  document.documentElement.dataset.nav = depth(to) < depth(from) ? 'back' : 'forward';
  doc.startViewTransition(() => flushSync(set));
}

/** The address bar's hash; or, inside a design-page frame (`local`), a hash of its own that never touches the page. */
function useHash(local?: string): [string, (h: string) => void] {
  const [hash, setHash] = useState(() => local ?? (location.hash || '#/'));
  useEffect(() => {
    if (local !== undefined) return;
    let shown = location.hash || '#/';
    const on = () => { const to = location.hash || '#/'; changeScreen(shown, to, () => setHash(to)); shown = to; };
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
  // the book's cover: the lesson's number, title and picture (its own `picture:`, else one of the main page's in turn)
  useEffect(() => setBookInfo(id => {
    const L = content.lessons.find(l => l.id === id);
    if (!L || !openLessons(content, state).has(L.id)) return null;
    const n = Number(/^L(\d+)$/.exec(L.id)?.[1] ?? 0);
    return { label: n ? t('book.lesson', { n }) : L.id, title: L.theme, picture: L.picture ?? standInPicture(L.number) };
  }), [content, state, t]);
  // Stop speech on every route change: hash is the trigger, not an input.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { stopSpeech(); }, [hash]);
  const [, route, arg, sub] = hash.split('/');
  // the ship comes to an island where the learner can see it: never in the middle of a lesson, never in a design-page frame
  const [fresh, seen] = useArrival(startHash === undefined && (!route || route === 'skepp' || route === 'karta'));

  let screen;
  let home = false;
  if (route === 'lesson' && arg) {
    const L = content.lessons.find(l => l.id === arg);
    if (L && openLessons(content, state).has(L.id)) {
      screen = <LessonRunner key={`${L.id}-${runKey}`} lesson={L} startAt={sub} onLeave={() => go('#/')} onRetry={() => setRunKey(k => k + 1)} />;
    } else screen = <main><p>{t('lessons.notOpen')}</p><button type="button" onClick={() => go('#/')}>{t('lesson.toLessons')}</button></main>;
  } else if (route === 'arkiv' && arg) {
    const L = content.lessons.find(l => l.id === arg);
    if (L && state.lessons.get(L.id)?.finished) screen = <ArkivReader key={L.id} lesson={L} go={go} onBack={() => (sub === 'karta' ? back('#/karta') : go('#/arkiv'))} />;
    else screen = <main><p>{t('lessons.notOpen')}</p><button type="button" onClick={() => go('#/arkiv')}>{t('common.back')}</button></main>;
  } else if (route === 'arkiv') screen = <ArkivScreen go={go} onBack={() => go('#/')} />;
  else if (route === 'ordlista') screen = <OrdlistaScreen go={go} onBack={() => go('#/')} />;
  else if (route === 'word' && arg) screen = <WordScreen key={arg} wordId={arg} onBack={() => go('#/ordlista')} />;
  else if (route === 'dojos') screen = <DojosScreen go={go} onBack={() => go('#/')} />;
  else if (route === 'dojo') screen = <DojoScreen onBack={() => back('#/dojos')} />;
  else if (route === 'grammar') screen = <GrammarDojoScreen onBack={() => back('#/dojos')} />;
  else if (route === 'write') screen = <WriteDojoScreen onBack={() => back('#/dojos')} />;
  else if (route === 'uttal' && arg) {
    const U = openUttal(content, state).find(u => u.id === arg);
    if (U) screen = <UttalRunner key={`${U.id}-${runKey}`} lesson={U} onLeave={() => go('#/uttal')} onRetry={() => setRunKey(k => k + 1)} />;
    else screen = <main><p>{t('lessons.notOpen')}</p><button type="button" onClick={() => go('#/uttal')}>{t('common.back')}</button></main>;
  } else if (route === 'uttal') screen = <UttalScreen go={go} onBack={() => go('#/dojos')} />;
  else if (route === 'skepp') screen = arg ? <IslandsScreen key={arg} cargo={arg === 'last'} go={go} onBack={() => go('#/skepp')} /> : <ShipScreen go={go} onBack={() => go('#/')} />;
  else if (route === 'karta') screen = <MapScreen key={arg ?? ''} start={arg} go={go} onBack={() => (arg ? back('#/') : go('#/'))} />;
  else if (route === 'settings') screen = <SettingsScreen onBack={() => go('#/')} />;
  else { home = true; screen = <HomeScreen go={go} />; }

  return (
    <TapProvider resetKey={hash}>
      <SaveBanner />
      <Suspense fallback={<main aria-busy="true" />}>{screen}</Suspense>
      {fresh && <Suspense fallback={null}><IslandCard id={fresh} fresh onClose={seen} onMap={id => { seen(); go(`#/karta/${id}`); }} /></Suspense>}
      {home && startHash === undefined && <HomeScreenHint />}
    </TapProvider>
  );
}

export function App(props: Parameters<typeof AppProvider>[0] extends infer P ? Omit<P & object, 'children'> : never) {
  return <AppProvider {...props}><Screens /></AppProvider>;
}
