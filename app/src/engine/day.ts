import { CONFIG } from './config';

/** Start of the next learning day (04:00 local) after `ts`. */
export function nextDayStart(ts: number): number {
  const d = new Date(ts);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), CONFIG.dayStartHour, 0, 0, 0);
  if (start.getTime() <= ts) start.setDate(start.getDate() + 1);
  return start.getTime();
}
