// The pizza collection (Edvard, 2026-12-22), in place of streaks. engine/pizza.ts holds the rules; here are:
//   - Pizzeria (#/pizzeria): the three latest pizzas from the oven, a button to all pizzas, and the learner's numbers
//     as the back of the book shows them (skills web, the two word pizzas, the share of a text), plus lessons and minutes;
//   - all pizzas (#/pizzeria/alla): the shelf, every pizza in content order; collected ones drawn (hot ones steam),
//     the rest an empty place with a "?";
//   - the card a tap opens: the pizza, where it is from, its ingredients (it – sv), the fact (marked "utkast" until
//     it has a source), when it was collected;
//   - the welcome on the main page when a pizza comes out of the oven, hot or cold;
//   - the line on a finished lesson: "Ugnen är tänd."
// Pizzas are drawn as SVG images (ui/pizzaArt.ts); each is drawn once per session and kept.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { TopBar } from './parts';
import type { Pizza } from '../content/types';
import type { PizzaEvent } from '../engine/events';
import { pizzasLeft, shelf } from '../engine/pizza';
import { snapshot } from '../engine/summary';
import { pizzaUrl } from './pizzaArt';
import { Pizza as WordPizza, Web } from './EndBack';
import { topWordsText } from './dojoNote';
import { greeting } from './HomeScreen';

const urls = new Map<string, string>();
/** One pizza as an image (the name is always shown next to it, so the image itself is silent). */
export function PizzaImg({ p, className }: { p: Pizza; className: string }) {
  let url = urls.get(p.id);
  if (!url) { url = pizzaUrl(p.id, p.name, p.draw); urls.set(p.id, url); }
  return <img className={className} src={url} alt="" draggable={false} />;
}

/** Rising steam over a pizza collected hot (Edvard: six streaks, each on its own rhythm; three with reduced motion). */
const STREAKS = [[12, 44, 14, -1], [25, 34, 12, 1], [38, 44, 10, -1], [51, 30, 12, 1], [64, 42, 14, -1], [77, 32, 10, 1]];
export function Steam() {
  return (
    <svg className="steam" viewBox="0 0 90 44" aria-hidden="true">
      {STREAKS.map(([x, h, top, d]) => <path key={x} d={`M${x},${h} C${x - 6 * d},${h - 8} ${x + 6 * d},${(h + top) / 2} ${x},${(h + top) / 2 - 4} C${x - 4 * d},${top + 4} ${x + 3 * d},${top} ${x},${top - 8}`} />)}
    </svg>
  );
}

/** "italiensk pizza": the label for a country code (the code itself if a new country has no label yet). */
function useOrigin() {
  const { t } = useTranslation();
  return (p: Pizza) => t('pizza.origin', { from: t(`pizza.from.${p.from}`, { defaultValue: p.from }) });
}

/** A modal that closes on Escape or a tap outside, and puts focus on its close button. */
function Modal({ label, className, onClose, children }: { label: string; className: string; onClose: () => void; children: (closeRef: React.RefObject<HTMLButtonElement | null>) => React.ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); was?.focus?.({ preventScroll: true }); };
  }, [onClose]);
  return (
    // the dark backdrop: a tap on it closes (Escape is handled above, so it needs no key handler of its own)
    <div className="modal-back" role="presentation" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal ${className}`} role="dialog" aria-modal="true" aria-labelledby={label}>{children(closeRef)}</div>
    </div>
  );
}

/** The card a tap on a pizza opens. */
function PizzaCard({ p, got, onClose }: { p: Pizza; got: PizzaEvent | undefined; onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const origin = useOrigin();
  const date = got && new Date(got.ts).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' });
  return (
    <Modal label="pizzacard-title" className="pizzacard" onClose={onClose}>
      {closeRef => <>
        <div className="peel">
          <PizzaImg p={p} className="cardpz" />
          {got?.hot && <Steam />}
        </div>
        <h2 id="pizzacard-title" lang="it">{p.name}</h2>
        <p className="from">{origin(p)}</p>
        <ul className="ing">{p.ing.map((x, i) => <li key={i}><i lang="it">{x.it}</i> – {x.sv}</li>)}</ul>
        <div className="rule" aria-hidden="true">❦</div>
        <p className="fact">{p.fact}{p.draft && <> <span className="draftmark">{t('pizza.draft')}</span></>}</p>
        {got && <p className="got">{t(got.hot ? 'pizza.gotHot' : 'pizza.gotCold', { date })}</p>}
        <button type="button" className="primary" ref={closeRef} onClick={onClose}>{t('common.close')}</button>
      </>}
    </Modal>
  );
}

/** A place on the shelf: the pizza on its board (steaming if collected hot), or an empty place. */
function Slot({ p, got, onOpen }: { p: Pizza; got: PizzaEvent | undefined; onOpen: (id: string) => void }) {
  const { t } = useTranslation();
  if (!got) return <li className="slot empty"><div className="board" aria-hidden="true"><span>?</span></div><small>&nbsp;</small></li>;
  return (
    <li className="slot">
      <button type="button" className="board" aria-label={got.hot ? `${p.name}, ${t('pizza.fresh')}` : p.name} onClick={() => onOpen(p.id)}>
        <PizzaImg p={p} className="shelfpz" />
        {got.hot && <Steam />}
      </button>
      <small lang="it">{p.name}</small>
    </li>
  );
}

function useShelf() {
  const { content, events } = useApp();
  const all = useMemo(() => content.pizzas ?? [], [content]);
  const got = useMemo(() => shelf(events).filter(e => all.some(p => p.id === e.pizzaId)), [events, all]);
  const byId = useMemo(() => new Map(got.map(e => [e.pizzaId, e])), [got]);
  return { all, got, byId };
}

/** Pizzeria: the latest pizzas, the way to all of them, and the learner's numbers. */
export function PizzeriaScreen({ go, onBack }: { go: (hash: string) => void; onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, events } = useApp();
  const { all, got, byId } = useShelf();
  const [open, setOpen] = useState<string | null>(null);
  const latest = got.slice(-3).reverse();
  const snap = useMemo(() => snapshot(content, state), [content, state]);
  const lessons = [...state.lessons.values()].filter(l => l.finished).length;
  const minutes = Math.round(events.reduce((s, e) => (e.type === 'lesson-finish' ? s + e.minutes : s), 0));
  const card = open ? all.find(p => p.id === open) : undefined;
  return (
    <main className="pizzeria">
      <TopBar title={t('pizza.title')} onLeave={onBack} />
      <h1>{t('pizza.title')}</h1>
      <h2>{t('pizza.latest')}</h2>
      {latest.length
        ? <ul className="shelf">{latest.map(e => { const p = all.find(x => x.id === e.pizzaId)!; return <Slot key={p.id} p={p} got={e} onOpen={setOpen} />; })}</ul>
        : <p className="muted">{t('pizza.none')}</p>}
      <button type="button" className="allpizzas" onClick={() => go('#/pizzeria/alla')}>{t('pizza.all', { n: got.length, total: all.length })}</button>
      <section className="stats" aria-labelledby="stats-title">
        <div className="rule" aria-hidden="true">❦</div>
        <h2 id="stats-title">{t('pizza.stats')}</h2>
        <p>{t('pizza.lessons', { n: lessons })}<br />{t('pizza.minutes', { n: minutes })}</p>
        <h3>{t('end.skills')}</h3>
        <Web before={snap.skills} after={snap.skills} k={1} />
        <h3>{t('end.words')}</h3>
        <div className="pizzas">
          {(['met', 'known'] as const).map(key => (
            <figure className="pizza" key={key}>
              <WordPizza n={snap.top[key]} label={t('end.pizzaLabel', { label: t(`end.${key}`), n: snap.top[key], top: topWordsText() })} />
              <figcaption><b>{snap.top[key]}</b><br />{t(`end.${key}`)}</figcaption>
            </figure>
          ))}
        </div>
        <p className="small">{t('end.ofTop', { n: topWordsText() })}</p>
        <h3>{t('end.reading')}</h3>
        <p><Trans i18nKey="end.share" values={{ met: Math.round(snap.share.met), known: Math.round(snap.share.known) }} components={{ b: <b /> }} /></p>
      </section>
      {card && <PizzaCard p={card} got={byId.get(card.id)} onClose={() => setOpen(null)} />}
    </main>
  );
}

/** All pizzas: the whole shelf, in the collection's order. */
export function PizzaShelfScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { all, got, byId } = useShelf();
  const [open, setOpen] = useState<string | null>(null);
  const card = open ? all.find(p => p.id === open) : undefined;
  return (
    <main className="pizzeria">
      <TopBar title={t('pizza.allTitle')} onLeave={onBack} />
      <h1>{t('pizza.allTitle')}</h1>
      <p className="muted">{t('pizza.count', { n: got.length, total: all.length })}</p>
      <ul className="shelf">{all.map(p => <Slot key={p.id} p={p} got={byId.get(p.id)} onOpen={setOpen} />)}</ul>
      {card && <PizzaCard p={card} got={byId.get(card.id)} onClose={() => setOpen(null)} />}
    </main>
  );
}

/** The oven, drawn for the welcome. */
function Oven() {
  return (
    <svg className="oven" viewBox="0 0 220 150" aria-hidden="true">
      <path d="M10,150 L10,80 C10,30 60,6 110,6 C160,6 210,30 210,80 L210,150 Z" fill="#b5543a" stroke="#05063c" strokeWidth="3" />
      {[70, 92, 114].map(y => <path key={y} d={`M14,${y} L206,${y}`} stroke="#8c3c28" strokeWidth="2" />)}
      <path d="M50,150 L50,96 C50,62 78,44 110,44 C142,44 170,62 170,96 L170,150 Z" fill="#2b1810" stroke="#05063c" strokeWidth="3" />
      <path d="M70,150 C66,128 80,118 84,104 C92,118 96,124 100,112 C106,124 116,120 118,104 C126,118 138,124 150,150 Z" fill="#ff9e22" />
      <path d="M86,150 C84,136 92,130 96,122 C102,132 108,132 112,124 C118,134 126,138 132,150 Z" fill="#ffe14a" />
    </svg>
  );
}

/** The welcome when a pizza comes out of the oven: hot the day after a lesson, cold later. */
export function PizzaWelcome({ ev, onClose }: { ev: PizzaEvent; onClose: () => void }) {
  const { t } = useTranslation();
  const { content, now } = useApp();
  const p = content.pizzas?.find(x => x.id === ev.pizzaId);
  if (!p) return null;
  return (
    <Modal label="pizzawelcome-title" className="pizzawelcome" onClose={onClose}>
      {closeRef => <>
        <p className="kicker" lang="it">{greeting(new Date(now()).getHours())}!</p>
        <Oven />
        <div className="peel">
          <PizzaImg p={p} className="wpz" />
          {ev.hot && <Steam />}
        </div>
        <h2 id="pizzawelcome-title">{t(ev.hot ? 'pizza.welcomeHot' : 'pizza.welcomeCold')}</h2>
        <p className="pname" lang="it">{p.name}</p>
        <p className="small">{t(ev.hot ? 'pizza.welcomeHotText' : 'pizza.welcomeColdText')}</p>
        <button type="button" className="primary" ref={closeRef} onClick={onClose}>{t('pizza.toShelf')}</button>
      </>}
    </Modal>
  );
}

/** The line on a finished lesson (any lesson lights the oven); none once the whole collection is on the shelf. */
export function OvenLine() {
  const { content, events } = useApp();
  const ids = useMemo(() => (content.pizzas ?? []).map(p => p.id), [content]);
  if (!ids.length || !pizzasLeft(ids, events)) return null;
  return (
    <p className="ovenline">
      <svg className="flame" viewBox="0 0 24 30" aria-hidden="true"><path d="M12,2 C14,9 21,12 20,20 C19,26 15,29 12,29 C8,29 4,26 4,20 C4,14 9,12 9,7 C11,9 12,11 12,13 C13,10 13,6 12,2Z" fill="#ff9e22" stroke="#05063c" strokeWidth="1.6" /></svg>
      <Trans i18nKey="pizza.ovenLit" components={{ b: <b /> }} />
    </p>
  );
}
