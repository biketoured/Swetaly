// An island's card, the same when the ship comes there (`fresh`) and whenever it is opened later: the portrait, the name, what
// the ship took aboard and its word, a fact, the island's numbers. An island ahead shows its coast in pencil and its name: the
// names are no secret, the card is what the voyage gives.
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PlayButton, Rich } from '../parts';
import { TapCtx } from '../tapContext';
import { Framed, Pencil } from './art';
import { Thing } from './Thing';
import { bare, useNumbers, useTrip } from './voyage';

/** A dialog: closes on Escape or a tap outside, keeps the focus inside, and gives it back. */
function Dialog({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>('.primary')?.focus({ preventScroll: true });
    return () => was?.focus?.({ preventScroll: true });
  }, []);
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose(); return; }
    if (e.key !== 'Tab') return;
    const all = [...box.current!.querySelectorAll<HTMLElement>('button, [tabindex="0"]')], first = all[0], last = all.at(-1);
    if (e.shiftKey ? document.activeElement === first : document.activeElement === last) { e.preventDefault(); (e.shiftKey ? last : first)?.focus(); }
  };
  return (
    <div className="modal-back" role="presentation" onKeyDown={key} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      {/* no tap bar here: it would open behind the dialog. A marked word is said aloud instead */}
      <div ref={box} className="modal isecard" role="dialog" aria-modal="true" aria-labelledby={label}><TapCtx.Provider value={null}>{children}</TapCtx.Provider></div>
    </div>
  );
}

export default function IslandCard({ id, fresh = false, onClose, onMap }: { id: string; fresh?: boolean; onClose: () => void; onMap?: (id: string) => void }) {
  const { t } = useTranslation();
  const trip = useTrip(), f = useNumbers();
  const x = trip?.byId.get(id);
  if (!trip || !x) return null;
  const got = trip.got.get(id), name = bare(x.it);
  return (
    <Dialog label="island-title" onClose={onClose}>
      <div className="scroll">
        <div className="pic">{got ? <Framed id={id} /> : <Pencil id={id} />}</div>
        {fresh && got && <p className="kick">{t(got.fair ? 'ship.fair' : 'ship.current')}</p>}
        <h2 id="island-title"><span lang="el">{name}</span><PlayButton text={name} /></h2>
        <p className="sv">{x.sv} · {trip.legOf(id).sv}</p>
        {got ? (
          <>
            <div className="ob">
              <Thing id={id} />
              <div><small>{t(fresh ? 'ship.taken' : 'ship.aboard')}</small><div className="word"><b lang="el">{x.object.it}</b><span>{x.object.sv}</span></div></div>
              <PlayButton text={x.object.it} />
            </div>
            <p className="fact"><Rich text={x.fact} /></p>
            <p className="nums">{f.size(x)} · {f.top(x)}</p>
            <p className="got">{t(got.fair ? 'ship.gotFair' : 'ship.gotCurrent', { n: trip.nth(id), date: f.date(got.ts) })}</p>
          </>
        ) : <p>{t(trip.next === id && trip.sailing ? 'ship.onWay' : 'ship.notYet')}</p>}
      </div>
      <div className={`btns${onMap ? '' : ' one'}`}>
        {onMap && <button type="button" onClick={() => onMap(id)}>{t('ship.onMap')}</button>}
        <button type="button" className="primary" onClick={onClose}>{t('common.close')}</button>
      </div>
    </Dialog>
  );
}
