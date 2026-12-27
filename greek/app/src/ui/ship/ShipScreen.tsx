// The ship (#/skepp; Edvard, 2026-12-27: instead of streaks). The view from the deck: the island the ship lies at, with its real
// skyline, the three latest things on deck, the next island, a cut of the chart, and the ways to all islands and the cargo. The
// log at the bottom holds the learner's own numbers. Rules in engine/ship.ts.
import { useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useApp } from '../AppContext';
import { Web } from '../EndBack';
import { Chart } from '../map/Chart';
import { CONFIG } from '../../engine/config';
import { snapshot } from '../../engine/summary';
import { Deck } from './Deck';
import IslandCard from './IslandCard';
import { Thing } from './Thing';
import { bare, useNumbers, useTrip } from './voyage';
import { isNight } from './WindLine';

const G = { g: <b className="gr" lang="el" /> };

export default function ShipScreen({ go, onBack }: { go: (hash: string) => void; onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, events, now } = useApp();
  const trip = useTrip(), f = useNumbers();
  const [open, setOpen] = useState<string | null>(null);
  const snap = useMemo(() => snapshot(content, state), [content, state]);
  if (!trip) return <main><button type="button" className="link" onClick={onBack}>← {t('common.back')}</button><p>{t('ship.none')}</p></main>;
  const { plan, here, next, sailing, log } = trip, total = plan.islands.length;
  const at = here ? trip.byId.get(here)! : null, to = next ? trip.byId.get(next)! : null;
  // the name in the sky: the next island when under way, else where the ship lies
  const name = sailing ? bare(to!.it) : at ? bare(at.it) : plan.start.it, shown = sailing ? next! : here;
  const long = Math.max(...name.split(' ').map(w => [...w].length));
  const latest = log.slice(-3).reverse().map(e => trip.byId.get(e.islandId)!);
  const lessons = [...state.lessons.values()].filter(l => l.finished).length;
  const minutes = Math.round(events.reduce((s, e) => (e.type === 'lesson-finish' ? s + e.minutes : s), 0));
  return (
    <main className="skepp">
      <header className="sk">
        <div className="back"><button type="button" className="link" onClick={onBack}>← {t('common.back')}</button></div>
        <div className="sk-name">
          <h1 style={{ ['--n' as string]: long }}>{sailing ? <Trans i18nKey="ship.towards" values={{ island: name }} components={{ g: <span lang="el" /> }} /> : <span lang="el">{name}</span>}</h1>
          <p>{sailing ? t(isNight(now()) ? 'ship.awake' : 'ship.tomorrow') : at ? t('ship.nth', { sv: at.sv, n: trip.nth(at.id), total }) : t('ship.startsHere', { place: plan.start.sv })}</p>
        </div>
        <div className="view">
          <Deck island={shown ?? 'peiraias'} sailing={sailing} empty={!latest.length} />
          {shown && <button type="button" className="isle" aria-label={t('ship.showCard', { island: name })} onClick={() => setOpen(shown)} />}
        </div>
        {latest.length > 0 && <ul className="things">{latest.map(x => <li key={x.id}><button type="button" onClick={() => setOpen(x.id)}><Thing id={x.id} /><span lang="el">{x.object.it}</span></button></li>)}</ul>}
      </header>
      <p className="sk-line">
        {sailing ? <Trans i18nKey={at ? 'ship.underWay' : 'ship.firstWay'} values={{ from: at ? bare(at.it) : plan.start.sv, island: name, nm: f.nm(to!.nm) }} components={G} />
          : !to ? t('ship.done', { total, nm: f.n(Math.round(trip.sailed)), place: plan.start.sv })
          : <Trans i18nKey={at ? 'ship.nextIs' : 'ship.waiting'} values={{ island: bare(to.it), nm: f.nm(to.nm), answers: CONFIG.dojoWind }} components={G} />}
      </p>
      <button type="button" className="chartb" aria-label={t('ship.openMap')} onClick={() => go('#/karta/skepp')}><Chart trip={trip} /></button>
      {at ? (
        <div className="sk-two">
          <button type="button" onClick={() => go('#/skepp/oar')}><b>{t('ship.all')}</b><span>{t('ship.of', { n: log.length, total })}</span></button>
          <button type="button" onClick={() => go('#/skepp/last')}><b>{t('ship.cargo')}</b><span>{t('ship.things', { count: log.length })}</span></button>
        </div>
      ) : <div className="sk-two one"><button type="button" onClick={() => go('#/skepp/oar')}><b>{t('ship.allN', { total })}</b></button></div>}
      {(lessons > 0 || at) && (
        <details className="log">
          <summary>{t('ship.log')} <span className="opens">{t('ship.miles', { n: f.n(Math.round(trip.sailed)) })}</span></summary>
          <p>{t('ship.lessons', { count: lessons })}<br />{t('ship.minutes', { n: f.n(minutes) })}</p>
          <h2>{t('end.skills')}</h2>
          <Web before={snap.skills} after={snap.skills} k={1} />
          <h2>{t('end.words')}</h2>
          <p className="counts"><span><b>{snap.words.met}</b> {t('end.met')}</span><span><b>{snap.words.known}</b> {t('end.known')}</span></p>
        </details>
      )}
      {open && <IslandCard id={open} onClose={() => setOpen(null)} onMap={id => go(`#/karta/${id}`)} />}
    </main>
  );
}
