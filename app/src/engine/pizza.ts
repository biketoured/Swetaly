// The pizza collection instead of streaks (Edvard, 2026-12-22). Any finished lesson (a new one, a replay, or an
// Uttalsdojo lesson) lights the oven. From the next learning day (it starts at 04:00) a pizza waits: shown the
// learning day right after, it is hot (it steams on the shelf); shown later, it has gone cold, but it is still yours.
// The oven holds one pizza: oven days not collected in between give one pizza, not several. Each pizza is a random
// one not yet collected; when all are collected, no more come (Edvard to decide what happens then: todo.md).
// Pure: no clock, no storage. The pick and hot/cold are logged in a PizzaEvent, so replay is stable.
import type { AppEvent, PizzaEvent } from './events';
import { CONFIG } from './config';

/** The learning day of a moment, as a day number (local calendar; before CONFIG.dayStartHour counts as the day before).
 *  Uses the local hour, not "ts minus 4 hours", so the night the clocks change still starts the day at 04:00. */
export function learningDay(ts: number): number {
  const d = new Date(ts);
  const day = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
  return d.getHours() < CONFIG.dayStartHour ? day - 1 : day;
}

/** The learning days the oven was lit, oldest first. */
export function ovenDays(events: AppEvent[]): number[] {
  const days = new Set<number>();
  for (const e of events) if (e.type === 'lesson-finish' || e.type === 'uttal') days.add(learningDay(e.ts));
  return [...days].sort((a, b) => a - b);
}

/** The pizzas collected, in the order they came out of the oven (one id counts once). */
export function shelf(events: AppEvent[]): PizzaEvent[] {
  const seen = new Set<string>();
  return events.filter((e): e is PizzaEvent => e.type === 'pizza')
    .sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1))
    .filter(e => !seen.has(e.pizzaId) && !!seen.add(e.pizzaId));
}

/** The pizza waiting at `now`, if any: the newest oven day before today and after the oven of the last pizza taken out.
 *  `oven` is that day; `hot` when it was yesterday. */
export function waitingPizza(events: AppEvent[], now: number): { oven: number; hot: boolean } | null {
  const today = learningDay(now);
  const lastTaken = Math.max(-Infinity, ...events.filter((e): e is PizzaEvent => e.type === 'pizza').map(e => e.oven));
  const days = ovenDays(events).filter(d => d < today && d > lastTaken);
  if (!days.length) return null;
  const oven = days[days.length - 1];
  return { oven, hot: oven === today - 1 };
}

/** A random pizza not yet collected (null when all are). `rand` is for tests. */
export function pickPizza(ids: string[], collected: Iterable<string>, rand: () => number = Math.random): string | null {
  const have = new Set(collected), left = ids.filter(id => !have.has(id));
  return left.length ? left[Math.floor(rand() * left.length)] : null;
}

/** Whether another pizza can still come out of the oven (false when the whole collection is on the shelf). */
export function pizzasLeft(ids: string[], events: AppEvent[]): boolean {
  const have = new Set(shelf(events).map(e => e.pizzaId));
  return ids.some(id => !have.has(id));
}
