import { CONFIG } from './config';

/** The learning day of a moment, as a day number (local calendar; before CONFIG.dayStartHour counts as the day before).
 *  Uses the local hour, not "ts minus 4 hours", so the night the clocks change still starts the day at 04:00. */
export function learningDay(ts: number): number {
  const d = new Date(ts);
  const day = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
  return d.getHours() < CONFIG.dayStartHour ? day - 1 : day;
}

/** Start of the next learning day (04:00 local) after `ts`. */
export function nextDayStart(ts: number): number {
  const d = new Date(ts);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), CONFIG.dayStartHour, 0, 0, 0);
  if (start.getTime() <= ts) start.setDate(start.getDate() + 1);
  return start.getTime();
}
