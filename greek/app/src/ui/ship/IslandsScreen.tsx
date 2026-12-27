// All islands (#/skepp/oar) and the cargo (#/skepp/last), two views of the same collection.
//   - The islands leg by leg, as the ship sails: the present leg open, the others a row of silhouettes. Islands ahead show their
//     coast in pencil and their name.
//   - The cargo on three shelves, ο, η and το: the words the ship has taken aboard, sorted by the one thing about a Greek noun
//     that has to be learned with it. They are a bonus: they never count as met words and never come up in the Dojo.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Island, VoyageLeg } from '../../content/types';
import { PlayButton, TopBar } from '../parts';
import { HEIGHTS, Mini, Pencil, Plate } from './art';
import IslandCard from './IslandCard';
import { ShipMark } from './ShipMark';
import { Thing } from './Thing';
import { articleOf, bare, letters, useTrip, type Trip } from './voyage';

function Leg({ leg, trip, start, onOpen }: { leg: VoyageLeg; trip: Trip; start: boolean; onOpen: (id: string) => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(start);
  const all = trip.plan.islands.filter(i => i.leg === leg.id), n = all.filter(i => trip.got.has(i.id)).length;
  return (
    <details className="legbox" open={open} onToggle={e => setOpen(e.currentTarget.open)}>
      <summary>
        <span className="t"><b lang="el">{leg.it}</b><span className="opens">{t('ship.of', { n, total: all.length })}</span></span>
        <span className="sv">{leg.sv}{leg.note && `, ${leg.note}`}</span>
        {!open && <span className="frieze" aria-hidden="true">{all.map(i => <Mini key={i.id} id={i.id} on={trip.got.has(i.id)} />)}</span>}
      </summary>
      {open && (
        <ul className="isl">
          {all.map(i => {
            const got = trip.got.has(i.id);
            return (
              <li key={i.id}>
                <button type="button" className={got ? '' : 'off'} onClick={() => onOpen(i.id)}>
                  {got ? <Plate id={i.id} /> : <Pencil id={i.id} />}
                  {trip.here === i.id && <span className="here"><ShipMark /></span>}
                  <span className="nm" lang="el" style={letters(bare(i.it))}>{bare(i.it)}</span>
                  {trip.here === i.id && <span className="sronly">{t('ship.isHere')}</span>}
                  {trip.next === i.id && <em>{t('ship.next')}</em>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </details>
  );
}

function Cargo({ trip, onOpen }: { trip: Trip; onOpen: (id: string) => void }) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<Island | null>(null);
  const things = [...trip.log].reverse().map(e => trip.byId.get(e.islandId)!);
  return (
    <>
      <p className="muted">{t(things.length ? 'ship.cargoHelp' : 'ship.cargoEmpty')}</p>
      {['ο', 'η', 'το'].map(a => {
        const mine = things.filter(x => articleOf(x.object.it) === a);
        return mine.length > 0 && (
          <section key={a} className="shelf">
            <h2 lang="el">{a}</h2>
            <ul>{mine.map(x => <li key={x.id}><button type="button" aria-pressed={picked === x} onClick={() => setPicked(p => (p === x ? null : x))}><Thing id={x.id} /><span lang="el" style={letters(bare(x.object.it))}>{bare(x.object.it)}</span></button></li>)}</ul>
          </section>
        );
      })}
      {picked && (
        <div className="gloss cargoword" role="region" aria-label={t('ship.word')}>
          <div className="inner">
            <PlayButton text={picked.object.it} />
            <div className="txt" aria-live="polite"><b lang="el">{picked.object.it}</b>{picked.object.sv}</div>
            <button type="button" className="link" lang="el" onClick={() => onOpen(picked.id)}>{bare(picked.it)} →</button>
          </div>
        </div>
      )}
    </>
  );
}

export default function IslandsScreen({ cargo, go, onBack }: { cargo: boolean; go: (hash: string) => void; onBack: () => void }) {
  const { t, i18n } = useTranslation();
  const trip = useTrip();
  const [open, setOpen] = useState<string | null>(null), [view, setView] = useState(cargo);
  if (!trip) return <main><TopBar title={t('ship.title')} onLeave={onBack} /><p>{t('ship.none')}</p></main>;
  // the leg the ship is on: that of the next island, or of the last one
  const now = trip.legOf(trip.next ?? trip.here ?? trip.plan.islands[0].id).id;
  return (
    <main>
      <TopBar title={t('ship.title')} onLeave={onBack} />
      <div className="shiphead"><h1>{t(view ? 'ship.cargo' : 'ship.all')}</h1><span>{view ? t('ship.things', { count: trip.log.length }) : t('ship.of', { n: trip.log.length, total: trip.plan.islands.length })}</span></div>
      <div className="maprow" role="group" aria-label={t('ship.show')}>
        <button type="button" className="small" aria-pressed={!view} onClick={() => setView(false)}>{t('ship.islands')}</button>
        <button type="button" className="small" aria-pressed={view} onClick={() => setView(true)}>{t('ship.cargo')}</button>
      </div>
      {view ? <Cargo trip={trip} onOpen={setOpen} /> : (
        <>
          {trip.plan.legs.map(l => <Leg key={l.id} leg={l} trip={trip} start={l.id === now} onOpen={setOpen} />)}
          <div className="scalenote">
            <p>{t('ship.scale')}</p>
            <ul className="scalebar">{[0, ...HEIGHTS].map((h, i) => <li key={h}><i style={{ background: `var(--i-l${i})` }} />{h.toLocaleString(i18n.language)}</li>)}</ul>
          </div>
        </>
      )}
      {open && <IslandCard id={open} onClose={() => setOpen(null)} onMap={id => go(`#/karta/${id}`)} />}
    </main>
  );
}
