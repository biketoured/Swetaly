// The line at a lesson's end: the lesson gave wind, and where the ship will be tomorrow. Nothing after the last island.
import { Trans, useTranslation } from 'react-i18next';
import { useApp } from '../AppContext';
import { lessonWind } from '../../engine/ship';
import { bare, useTrip } from './voyage';
import { ShipMark } from './ShipMark';

/** After midnight "tomorrow" is wrong: the ship is there when the learner wakes up (the learning day starts at 04:00). */
export const isNight = (ts: number): boolean => new Date(ts).getHours() < 4;

export function WindLine() {
  const { t } = useTranslation();
  const { events, now } = useApp();
  const trip = useTrip(), at = now();
  const wind = trip && lessonWind(events, trip.plan.islands.map(i => i.id), at);
  if (!wind) return null;
  const key = wind.already ? 'ship.windAlready' : isNight(at) ? 'ship.windNight' : 'ship.wind';
  return <p className="windline"><ShipMark /><span><Trans t={t} i18nKey={key} values={{ island: bare(trip.byId.get(wind.to)!.it) }} components={{ g: <b className="gr" lang="el" /> }} /></span></p>;
}
