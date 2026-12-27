// The ship and the hundred islands, instead of streaks (outline.md, "The ship"; Edvard, 2026-12-26/27). Any finished lesson
// (a new one, a replay, or an Uttalsdojo lesson) gives wind. From the next learning day (it starts at 04:00) the ship is at the
// next island of the route: in a fair wind when the lesson was yesterday, with the current when it was longer ago. The ship makes
// one island per visit: wind from several days in between gives one island, not several. Nothing is ever taken back. After the
// last island the ship stays in harbour there.
// Pure: no clock, no storage. The island and how it was reached are logged (IslandEvent), so replay is stable, and islands are
// logged by id, so the route can change without moving a ship that is under way.
import type { AppEvent, IslandEvent } from './events';
import { learningDay } from './day';

/** The learning days that gave wind, oldest first. (If a dojo session should give wind too, this is the only place to change.) */
export function windDays(events: AppEvent[]): number[] {
  const days = new Set<number>();
  for (const e of events) if (e.type === 'lesson-finish' || e.type === 'uttal') days.add(learningDay(e.ts));
  return [...days].sort((a, b) => a - b);
}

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
  /** a lesson has given wind since the ship came here, so it is on its way to `next` */
  sailing: boolean;
}

export function voyageOf(events: AppEvent[], route: string[]): Voyage {
  const log = reached(events, route), next = nextIsland(events, route), used = lastWind(events);
  return { log, here: log.at(-1)?.islandId ?? null, next, sailing: next !== null && windDays(events).some(d => d > used) };
}

/** What a lesson finished at `now` does: where the ship will be on the next learning day, and whether it was already on its way
 *  there (the second lesson of a day). An island still waiting from an earlier day comes first, so the wind takes the ship to the
 *  one after it. null when there is nowhere left to go. */
export function lessonWind(events: AppEvent[], route: string[], now: number): { to: string; already: boolean } | null {
  const today = learningDay(now), waiting = arrival(events, route, now);
  const have = new Set(reached(events, route).map(e => e.islandId));
  if (waiting) have.add(waiting.islandId);
  const to = route.find(id => !have.has(id));
  if (!to) return null;
  const lessonsToday = events.filter(e => (e.type === 'lesson-finish' || e.type === 'uttal') && learningDay(e.ts) === today).length;
  return { to, already: lessonsToday > 1 };
}
