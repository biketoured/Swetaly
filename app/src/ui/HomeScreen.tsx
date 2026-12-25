// The main page (Edvard, 2026-12-14; layout A): one of Edvard's photos as a painting at
// the top, fading into the page (style in Settings: dots, mosaic or blur; ui/painting.ts), the place name in its
// bottom right corner, an Italian greeting for the phone's local time, one big accent-coloured button to the next
// lesson, then tiles in the main colour with a line icon each, two per row: Ordlista, Grammatikbok (coming), Dojo,
// Arkiv, Spel (coming), Pizzeria (the pizza collection and the numbers, 2026-12-22), Karta (the map, 2026-12-25). Settings behind the gear.
// When a pizza waits in the oven (engine/pizza.ts), the main page takes it out and shows it (ui/PizzeriaScreen.tsx). No bottom menu: every other screen has a back arrow to this page.
// Also the Dojo page: the three dojos (words, writing, grammar), each saying whether something is waiting.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { nextLesson, dojoQueue, writeQueue } from '../engine/queues';
import { duePoints } from '../engine/grammar';
import { uttalWaiting } from '../engine/uttal';
import { lessonMinutes } from './LessonRunner';
import { UpdateBanner } from './UpdateBanner';
import { TopBar } from './parts';
import { painter, paintIn, paintingFor, type PaintStyle } from './painting';
import { pickPizza, shelf, waitingPizza } from '../engine/pizza';
import type { PizzaEvent } from '../engine/events';
import { PizzaWelcome } from './PizzeriaScreen';

/** Line icons for the tiles (drawn for Hippolangus; the stroke takes the tile's text colour). */
const ICONS: Record<string, ReactNode> = {
  words: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M8.5 2.5v3M12 2.5v3M15.5 2.5v3M8.5 10h7M8.5 13.5h7M8.5 17h4.5" /></svg>,
  grammar: <svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="19" textAnchor="middle">§</text></svg>,
  dojo: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 12h9" /><rect x="4" y="7.5" width="3.5" height="9" rx="1" /><rect x="16.5" y="7.5" width="3.5" height="9" rx="1" /><path d="M2.5 10v4M21.5 10v4" /></svg>,
  archive: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11.5L20 7.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" /><path d="M8 4v5h7.5V4M12.5 5.5v2" /><rect x="7.5" y="13" width="9" height="7" /></svg>,
  pizza: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6.5C9 3.2 15 3.2 20.5 6.5L12 21.5Z" /><path d="M5.3 9.6C9.7 7.4 14.3 7.4 18.7 9.6" /><circle cx="10" cy="12.4" r="1.2" /><circle cx="13.8" cy="14.6" r="1.1" /><circle cx="13" cy="11" r="0.9" /></svg>,
  map: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6.5L9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20z" /><path d="M9 4v13.5M15 6.5V20" /></svg>,
  games: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="15.5" width="18" height="5" rx="1.5" /><path d="M9 15.5V9.5" /><circle cx="9" cy="7" r="2.5" /><circle cx="15" cy="13.6" r="1.1" /><circle cx="18" cy="13.6" r="1.1" /></svg>,
};

/** The learning day as a number (the day starts at 04:00, local time), to pick today's painting. */
function dayNumber(ts: number): number {
  const d = new Date(ts - 4 * 3600_000);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

/** Painted canvases, so returning to the main page doesn't paint again: key = picture, style, colours and size. */
const painted = new Map<string, HTMLCanvasElement>();
/** Forgets the painted pictures, so the next main page paints itself in again (when the book closes after a lesson). */
export function forgetPainted(): void { painted.clear(); }

function Painting({ id, style, theme }: { id: string; style: PaintStyle; theme: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !canvas.getContext?.('2d')) return;
    const css = getComputedStyle(document.documentElement);
    const bg = css.getPropertyValue('--bg').trim(), grout = css.getPropertyValue('--stone').trim();
    const key = [id, style, bg, grout, canvas.clientWidth, canvas.clientHeight].join('|');
    const show = (from: HTMLCanvasElement, fade: boolean) => {
      canvas.width = from.width; canvas.height = from.height;
      canvas.getContext('2d')!.drawImage(from, 0, 0);
      canvas.classList.toggle('instant', !fade); canvas.classList.add('shown');
    };
    const done = painted.get(key);
    if (done) { show(done, false); return; }
    let alive = true, stop = () => {};
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      // Dots and mosaic paint themselves in on the page over about a second (Edvard, 2026-12-19). The blurred picture,
      // and every style with "reduce motion", is painted off screen and then fades in whole. Either way the work is
      // spread over frames, so the page answers taps while it paints.
      const onPage = style !== 'blur' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const target = onPage ? canvas : document.createElement('canvas');
      if (onPage) { canvas.classList.remove('instant'); canvas.classList.add('shown'); }
      const job = painter(target, img, { style, bg, grout, width: canvas.clientWidth, height: canvas.clientHeight }, onPage);
      stop = paintIn(job, onPage ? 1100 : 0, count => {
        if (!count) return;
        const keep = document.createElement('canvas');   // a copy, so returning to the main page shows it at once
        keep.width = target.width; keep.height = target.height; keep.getContext('2d')!.drawImage(target, 0, 0);
        painted.set(key, keep);
        if (!onPage) show(keep, true);
      });
    };
    img.src = `${import.meta.env.BASE_URL}paintings/${id}.jpg`;
    return () => { alive = false; stop(); };
  }, [id, style, theme]);
  return <canvas ref={ref} className="painting" aria-hidden="true" />;
}

/** The greeting for an hour of the day (local time). Native check pending (content/checks-pending.md). */
export function greeting(hour: number): string {
  if (hour >= 4 && hour < 13) return 'Buongiorno';
  if (hour >= 13 && hour < 17) return 'Salve';
  return 'Buona sera';
}

/** Takes a waiting pizza out of the oven: picks one not yet collected and logs it, once (React may run effects twice). */
function useOvenPizza(on: boolean): [PizzaEvent | null, () => void] {
  const { content, events, now, log } = useApp();
  const [fresh, setFresh] = useState<PizzaEvent | null>(null);
  const busy = useRef(false);
  useEffect(() => {
    const ids = (content.pizzas ?? []).map(p => p.id);
    if (!on || busy.current || !ids.length) return;
    const wait = waitingPizza(events, now());
    const id = wait && pickPizza(ids, shelf(events).map(e => e.pizzaId));
    if (!wait || !id) return;
    busy.current = true;
    log([{ type: 'pizza', pizzaId: id, hot: wait.hot, oven: wait.oven }])
      .then(([e]) => setFresh(e as PizzaEvent), () => {})
      .finally(() => { busy.current = false; });
  }, [on, content, events, now, log]);
  return [fresh, () => setFresh(null)];
}

export function HomeScreen({ go, collect = false }: { go: (hash: string) => void; collect?: boolean }) {
  const { t } = useTranslation();
  const { content, state, now, settings } = useApp();
  const [fresh, closeFresh] = useOvenPizza(collect);
  const nl = nextLesson(content, state);
  const t0 = now();
  const waiting = dojoQueue(content, state, t0).length + writeQueue(content, state, t0).queue.length + duePoints(content, state, t0).length;
  const hello = greeting(new Date(t0).getHours());
  const pic = paintingFor(dayNumber(t0));
  const tile = (icon: string, label: string, onClick: (() => void) | null, sub?: string) => (
    <button type="button" className={`tile${onClick ? '' : ' soon'}`} disabled={!onClick} onClick={onClick ?? undefined}>
      {ICONS[icon]}
      <span className="tile-label">{label}</span>
      {(sub || !onClick) && <span className="tile-sub">{onClick ? sub : t('home.soon')}</span>}
    </button>
  );
  return (
    <main className="home">
      <div className="homehero">
        <Painting id={pic.id} style={settings.picture} theme={settings.theme} />
        <button type="button" className="small gear" aria-label={t('nav.settings')} onClick={() => go('#/settings')}>⚙</button>
      </div>
      <div className="homehead">
        {pic.place && <div className="place">{pic.place}</div>}
        <h1 lang="it">{hello}</h1>
      </div>
      <UpdateBanner />
      {nl ? (
        <button type="button" className="nextlesson" onClick={() => go(`#/lesson/${nl.id}`)}>
          <span className="nl-kind">{t('today.next')}</span>
          <span className="nl-title">{nl.id} · {nl.theme}</span>
          <span className="nl-go">{state.lessons.get(nl.id)?.finished ? t('today.retry') : t('today.start')} · ≈ {t('today.minutes', { n: lessonMinutes(nl) })}</span>
        </button>
      ) : <div className="card"><p>{t('today.allDone')}</p></div>}
      <div className="tiles">
        {tile('words', t('nav.words'), () => go('#/ordlista'))}
        {tile('grammar', t('home.grammarBook'), null)}
        {tile('dojo', t('home.dojo'), () => go('#/dojos'), waiting > 0 ? (settings.backlogCounter ? t('home.waitingCount', { n: waiting }) : t('home.waiting')) : undefined)}
        {tile('archive', t('home.archive'), () => go('#/arkiv'))}
        {tile('games', t('home.games'), null)}
        {tile('pizza', t('home.pizzeria'), () => go('#/pizzeria'))}
        {tile('map', t('home.map'), () => go('#/karta'))}
      </div>
      {fresh && <PizzaWelcome ev={fresh} onClose={closeFresh} />}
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
    ['#/uttal', t('dojos.uttal'), t('dojos.uttalHelp'), uttalWaiting(content, state)],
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
