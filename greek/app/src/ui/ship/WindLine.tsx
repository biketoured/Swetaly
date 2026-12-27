// The line at a lesson's end, and in the dojos: there is wind, and where the ship will be tomorrow. Nothing after the last island.
import { Trans, useTranslation } from 'react-i18next';
import { useApp } from '../AppContext';
import { CONFIG } from '../../engine/config';
import { dojoAnswers, windToday } from '../../engine/ship';
import { bare, useTrip } from './voyage';
import { ShipMark } from './ShipMark';

/** After midnight "tomorrow" is wrong: the ship is there when the learner wakes up (the learning day starts at 04:00). */
export const isNight = (ts: number): boolean => new Date(ts).getHours() < 4;

/** `news`: only when the ship wasn't on its way already. */
export function WindLine({ news = false }: { news?: boolean }) {
  const { t } = useTranslation();
  const { events, now } = useApp();
  const trip = useTrip(), at = now();
  const wind = trip && windToday(events, trip.plan.islands.map(i => i.id), at);
  if (!wind || (news && wind.already)) return null;
  const key = wind.already ? 'ship.windAlready' : isNight(at) ? 'ship.windNight' : 'ship.wind';
  return <p className="windline"><ShipMark /><span><Trans t={t} i18nKey={key} values={{ island: bare(trip.byId.get(wind.to)!.it) }} components={{ g: <b className="gr" lang="el" /> }} /></span></p>;
}

/** Under the card in a dojo: once, from the answer that gave the wind until the next one, and when the queue is empty (`end`). */
export function DojoWind({ end }: { end: boolean }) {
  const { events, now } = useApp();
  const n = dojoAnswers(events, now());
  return <div role="status">{end ? n >= CONFIG.dojoWind && <WindLine /> : n === CONFIG.dojoWind && <WindLine news />}</div>;
}
