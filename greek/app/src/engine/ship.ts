// The ship and the hundred islands, instead of streaks (outline.md, "The ship"; Edvard, 2026-12-26/27). Any finished lesson
// (a new one, a replay, or an Uttalsdojo lesson) gives wind, and so do ten answers in the dojos on one learning day. From the next learning day (it starts at 04:00) the ship is at the
// next island of the route: in a fair wind when that was yesterday, with the current when it was longer ago. The ship makes
// one island per visit: wind from several days in between gives one island, not several. Nothing is ever taken back. After the
// last island the ship stays in harbour there.
// Pure: no clock, no storage. The island and how it was reached are logged (IslandEvent), so replay is stable, and islands are
// logged by id, so the route can change without moving a ship that is under way.
import type { AppEvent, IslandEvent } from './events';
import { CONFIG } from './config';
import { learningDay } from './day';

/** An answer in one of the three dojos, right or wrong ("Vet inte" and "Kan redan" too; "Kan redan" exists only there). */
const inDojo = (e: AppEvent) => e.type === 'known' || ((e.type === 'answer' || e.type === 'dont-know' || e.type === 'grammar') && e.where === 'dojo');

/** Per learning day: finished lessons, and answers in the dojos together (an undone answer doesn't count). */
function study(events: AppEvent[]): Map<number, { lessons: number; dojo: number }> {
  const undone = new Set(events.flatMap(e => (e.type === 'undo' ? [e.target] : [])));
  const days = new Map<number, { lessons: number; dojo: number }>();
  for (const e of events) {
    const lesson = e.type === 'lesson-finish' || e.type === 'uttal';
    if (!lesson && (!inDojo(e) || undone.has(e.id))) continue;
    const day = learningDay(e.ts), d = days.get(day) ?? { lessons: 0, dojo: 0 };
    if (lesson) d.lessons++; else d.dojo++;
    days.set(day, d);
  }
  return days;
}

/** The learning days that gave wind, oldest first: a finished lesson, or CONFIG.dojoWind answers in the dojos. What gives wind
 *  is decided here and in windToday. */
export function windDays(events: AppEvent[]): number[] {
  return [...study(events)].filter(([, d]) => d.lessons > 0 || d.dojo >= CONFIG.dojoWind).map(([day]) => day).sort((a, b) => a - b);
}

/** Answers in the dojos so far on the learning day of `now`. */
export const dojoAnswers = (events: AppEvent[], now: number): number => study(events).get(learningDay(now))?.dojo ?? 0;

/** The islands reached, in the order the ship came there (an island counts once; only islands on the route). */
export function reached(events: AppEvent[], route: string[]): IslandEvent[] {
  const left = new Set(route);
  return events.filter((e): e is IslandEvent => e.type === 'island')
    .sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1))
    .filter(e => left.delete(e.islandId));
}

/** The next island the ship hasn't reached, or null when the voyage is over. */
export function nextIsland(events: AppEvent[], route: string[]): string | null {
  const have = new Set(reached(events, route).map(e => e.islandId));
  return route.find(id => !have.has(id)) ?? null;
}

const lastWind = (events: AppEvent[]) => Math.max(-Infinity, ...events.filter((e): e is IslandEvent => e.type === 'island').map(e => e.wind));

/** The island the ship has come to at `now`, if any: what to log. `wind` is the newest windy day before today that hasn't
 *  been used; `fair` when that was yesterday. */
export function arrival(events: AppEvent[], route: string[], now: number): { islandId: string; wind: number; fair: boolean } | null {
  const today = learningDay(now), used = lastWind(events), islandId = nextIsland(events, route);
  const wind = windDays(events).filter(d => d < today && d > used).at(-1);
  return islandId && wind !== undefined ? { islandId, wind, fair: wind === today - 1 } : null;
}

export interface Voyage {
  /** islands reached, in order */
  log: IslandEvent[];
  /** where the ship lies: the last island reached, or null in the first harbour */
  here: string | null;
  /** the next island, or null after the last */
  next: string | null;
  /** there has been wind since the ship came here, so it is on its way to `next` */
  sailing: boolean;
}

export function voyageOf(events: AppEvent[], route: string[]): Voyage {
  const log = reached(events, route), next = nextIsland(events, route), used = lastWind(events);
  return { log, here: log.at(-1)?.islandId ?? null, next, sailing: next !== null && windDays(events).some(d => d > used) };
}

/** What the wind at `now` does (a lesson just finished, or the tenth dojo answer): where the ship will be on the next learning
 *  day, and whether it was already on its way there (the day's second lesson, or a lesson and ten dojo answers). An island still waiting from an earlier day comes first, so the wind takes the ship to the
 *  one after it. null when there is nowhere left to go. */
export function windToday(events: AppEvent[], route: string[], now: number): { to: string; already: boolean } | null {
  const today = learningDay(now), waiting = arrival(events, route, now);
  const have = new Set(reached(events, route).map(e => e.islandId));
  if (waiting) have.add(waiting.islandId);
  const to = route.find(id => !have.has(id));
  if (!to) return null;
  const d = study(events).get(today);
  return { to, already: !!d && d.lessons + (d.dojo >= CONFIG.dojoWind ? 1 : 0) > 1 };
}
