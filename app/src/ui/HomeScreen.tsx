// The main page (Edvard, 2026-12-14): an Italian greeting for the phone's local time, one big accent-coloured button
// to the next lesson, then tiles in the main colour, two per row: Ordlista, Grammatikbok (coming), Dojo, Arkiv,
// Spel (coming). Settings behind the gear. No bottom menu: every other screen has a back arrow to this page.
// Also the Dojo page: the three dojos (words, writing, grammar), each saying whether something is waiting.
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { nextLesson, dojoQueue, writeQueue } from '../engine/queues';
import { duePoints } from '../engine/grammar';
import { lessonMinutes } from './LessonRunner';
import { UpdateBanner } from './UpdateBanner';
import { PlayButton, TopBar } from './parts';

/** The greeting for an hour of the day (local time). Native check pending (content/checks-pending.md). */
export function greeting(hour: number): string {
  if (hour >= 4 && hour < 13) return 'Buongiorno';
  if (hour >= 13 && hour < 17) return 'Salve';
  return 'Buona sera';
}

export function HomeScreen({ go }: { go: (hash: string) => void }) {
  const { t } = useTranslation();
  const { content, state, now, settings } = useApp();
  const nl = nextLesson(content, state);
  const t0 = now();
  const waiting = dojoQueue(content, state, t0).length + writeQueue(content, state, t0).queue.length + duePoints(content, state, t0).length;
  const hello = greeting(new Date(t0).getHours());
  const tile = (label: string, onClick: (() => void) | null, sub?: string) => (
    <button type="button" className={`tile${onClick ? '' : ' soon'}`} disabled={!onClick} onClick={onClick ?? undefined}>
      <span className="tile-label">{label}</span>
      {(sub || !onClick) && <span className="tile-sub">{onClick ? sub : t('home.soon')}</span>}
    </button>
  );
  return (
    <main className="home">
      <UpdateBanner />
      <div className="homehead">
        <h1 lang="it">{hello}</h1>
        <PlayButton text={hello} />
        <span className="spacer" />
        <button type="button" className="small gear" aria-label={t('nav.settings')} onClick={() => go('#/settings')}>⚙</button>
      </div>
      {nl ? (
        <button type="button" className="nextlesson" onClick={() => go(`#/lesson/${nl.id}`)}>
          <span className="nl-kind">{t('today.next')}</span>
          <span className="nl-title">{nl.id} · {nl.theme}</span>
          <span className="nl-go">{state.lessons.get(nl.id)?.finished ? t('today.retry') : t('today.start')} · ≈ {t('today.minutes', { n: lessonMinutes(nl) })}</span>
        </button>
      ) : <div className="card"><p>{t('today.allDone')}</p></div>}
      <div className="tiles">
        {tile(t('nav.words'), () => go('#/ordlista'))}
        {tile(t('home.grammarBook'), null)}
        {tile(t('home.dojo'), () => go('#/dojos'), waiting > 0 ? (settings.backlogCounter ? t('home.waitingCount', { n: waiting }) : t('home.waiting')) : undefined)}
        {tile(t('home.archive'), () => go('#/arkiv'))}
        {tile(t('home.games'), null)}
      </div>
    </main>
  );
}

/** The Dojo page: one button per dojo; each opens its own screen, which handles "nothing due" and "not open yet". */
export function DojosScreen({ go, onBack }: { go: (hash: string) => void; onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, now, settings } = useApp();
  const t0 = now();
  const rows: [string, string, string, number][] = [
    ['#/dojo', t('dojos.words'), t('dojos.wordsHelp'), dojoQueue(content, state, t0).length],
    ['#/write', t('dojos.write'), t('dojos.writeHelp'), writeQueue(content, state, t0).queue.length],
    ['#/grammar', t('dojos.grammar'), t('dojos.grammarHelp'), duePoints(content, state, t0).length],
  ];
  return (
    <main>
      <TopBar title={t('home.dojo')} onLeave={onBack} />
      <h1>{t('home.dojo')}</h1>
      {rows.map(([hash, name, help, n]) => (
        <button type="button" key={hash} className="dojorow" onClick={() => go(hash)}>
          <span className="tile-label">{name}</span>
          <span className="muted">{help}</span>
          <span className={n > 0 ? 'waiting' : 'muted'}>{n > 0 ? (settings.backlogCounter ? t('home.waitingCount', { n }) : t('home.waiting')) : t('dojos.nothing')}</span>
        </button>
      ))}
    </main>
  );
}
