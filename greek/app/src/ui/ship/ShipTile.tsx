// The ship on the main page: one tile across both columns, where it lies or where it is heading. No number and no badge: nothing
// here can look like a debt. The drawing loads when the page is up; its place is kept, so nothing jumps.
import { lazy, Suspense } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { bare, useTrip } from './voyage';
import { ShipMark } from './ShipMark';

const Thumb = lazy(() => import('./art').catch(() => ({ default: () => null })));

export function ShipTile({ onOpen }: { onOpen: () => void }) {
  const { t } = useTranslation();
  const trip = useTrip();
  if (!trip) return null;
  const shown = trip.sailing ? trip.next : trip.here;
  return (
    <button type="button" className="tile shiptile" onClick={onOpen}>
      <ShipMark />
      <span className="tx">
        <span className="tile-label">{t('home.ship')}</span>
        <span className="tile-sub">
          {shown ? <Trans i18nKey={trip.sailing ? 'ship.to' : 'ship.at'} values={{ island: bare(trip.byId.get(shown)!.it) }} components={{ g: <span lang="el" /> }} /> : t('ship.inPort', { place: trip.plan.start.sv })}
        </span>
      </span>
      {shown && <span className="pic"><Suspense fallback={null}><Thumb id={shown} reached={!trip.sailing} /></Suspense></span>}
    </button>
  );
}
