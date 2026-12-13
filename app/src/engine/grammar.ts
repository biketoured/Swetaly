// How well each grammar point is known, and what the grammar dojo asks next (docs/grammar-dojo.md).
//
// A point sits in many sentences, so it is graded on its share right, not on each answer (E2, Edvard 2026-12-10):
//   - answers since the last review are pooled, wherever they came from (a lesson's exercises or the dojo);
//   - once the point is due and the pool holds 4 answers, the pool closes as ONE review: Bra, Svårt or Igen;
//   - a miss brings the point back the next learning day, with another sentence, but doesn't reset its memory.
// Pure: no clock, no storage. `now` is passed in.
import type { Content, Drill, Exercise } from '../content/types';
import type { Rating } from './events';
import type { LearnerState } from './state';
import { CONFIG } from './config';
import { nextDayStart } from './day';
import { norm } from './answer';
import { newCard, recall, reviewGrammar, type Card } from './fsrs';

export interface GrammarState {
  pointId: string;
  /** share of FSRS's stability growth a passed review keeps: 1 normally, less for core verbs (CONFIG.grammar.growth) */
  growth: number;
  /** the memory, after the first closed review (null before it) */
  card: Card | null;
  /** answers since the last closed review */
  pool: { n: number; right: number };
  /** a miss: due again from this moment (the start of a learning day) */
  soon: number | null;
  /** "Vet inte": not asked again before this moment */
  notBefore: number | null;
  /** drill → when it was last asked */
  seen: Map<string, number>;
  /** all answers so far */
  total: number;
  right: number;
}

/** The growth share of a point's group (content.grammar[id].growth): 0.4 slow, 0.7 medium, 1 otherwise. */
export const growthShare = (group?: 'slow' | 'medium'): number => (group ? CONFIG.grammar.growth[group] : 1);

export const emptyGrammar = (pointId: string, growth = 1): GrammarState => ({
  pointId, growth, card: null, pool: { n: 0, right: 0 }, soon: null, notBefore: null, seen: new Map(), total: 0, right: 0,
});

/** Whether a point is due before the learning day of `now` ends. A point without a closed review is always due. */
export function isDue(g: GrammarState | undefined, now: number): boolean {
  if (!g) return true;
  if (g.notBefore !== null && now < g.notBefore) return false;
  if (!g.card) return true;
  return Math.min(g.card.due.getTime(), g.soon ?? Infinity) < nextDayStart(now);
}

export function poolRating(n: number, right: number): Rating {
  const share = right / n;
  return share >= CONFIG.grammar.good ? 3 : share >= CONFIG.grammar.hard ? 2 : 1;
}

/** One answer, worth 1 (right), 0 (wrong) or in between (right, with a clue). Changes `g`; used by replay, which owns it. */
export function addEvidence(g: GrammarState, ts: number, credit: number): void {
  const due = isDue(g, ts);
  g.total++; g.pool.n++;
  g.right += credit; g.pool.right += credit;
  if (due && g.pool.n >= CONFIG.grammar.pool) {
    const before = g.card ?? newCard(ts);
    const rating = poolRating(g.pool.n, g.pool.right);
    g.card = reviewGrammar(before, ts, rating);
    if (g.growth < 1) g.card = slowed(before, g.card, ts, rating, g.growth);
    g.pool = { n: 0, right: 0 };
    g.soon = null; g.notBefore = null;
  }
  if (credit === 0) g.soon = Math.min(g.soon ?? Infinity, nextDayStart(ts));
}

/**
 * The core verbs (Edvard, 2026-12-12: "answering correctly has a weaker strength than usual so it takes more
 * repetition"). A passed review keeps only `share` of the stability FSRS would add (0.4 or 0.7, CONFIG.grammar.growth),
 * and the next interval shrinks by the same share (at least one day). A failed review is untouched.
 */
export function slowed(before: Card, after: Card, ts: number, rating: Rating, share: number): Card {
  if (rating === 1 || after.stability <= before.stability) return after;
  const stability = before.stability + (after.stability - before.stability) * share;
  const days = Math.max(1, Math.round(after.scheduled_days * stability / after.stability));
  return { ...after, stability, scheduled_days: days, due: new Date(ts + days * 864e5) };
}

/** "Vet inte": neutral for the memory, as for words, but the point comes back the next learning day. */
export function postpone(g: GrammarState, ts: number): void {
  g.notBefore = nextDayStart(ts);
  g.soon = nextDayStart(ts);
}

/** The points a wrong answer is really about: those of the note on the option or common error it matched. */
export function blamedPoints(ex: Exercise, given: string | undefined, content: Content | null): string[] {
  if (ex.type === 'verb-grid') return ex.grammar ?? [];
  const n = norm(given);
  const hit = ex.options.find(o => norm(o.it) === n) ?? ex.common_errors.find(c => norm(c.it) === n);
  return [...new Set((hit?.notes ?? []).map(x => content?.noteGrammar?.[x.id]).filter((x): x is string => !!x))];
}

/** The drills this learner can get: the point's lesson and the sentence's lesson are passed, and the point has enough. */
export function openDrills(content: Content, state: LearnerState): Map<string, Drill[]> {
  const passed = (id: string) => state.lessons.get(id)?.passed ?? false;
  const out = new Map<string, Drill[]>();
  for (const d of content.drills ?? []) {
    const p = content.grammar?.[d.point];
    if (!p || !passed(p.taughtIn) || !passed(d.lesson)) continue;
    const l = out.get(d.point); if (l) l.push(d); else out.set(d.point, [d]);
  }
  for (const [id, l] of out) if (new Set(l.map(d => d.it)).size < CONFIG.grammar.minDrills) out.delete(id);
  return out;
}

/** The points due today, those with the fewest answers in their pool first, so the questions mix the points. */
export function duePoints(content: Content, state: LearnerState, now: number, open = openDrills(content, state)): string[] {
  return [...open.keys()]
    .filter(id => isDue(state.grammar.get(id), now))
    .map(id => { const g = state.grammar.get(id); return { id, n: g?.pool.n ?? 0, r: g?.card ? recall(g.card, now) : 0 }; })
    .sort((a, b) => a.n - b.n || a.r - b.r || (a.id < b.id ? -1 : 1))
    .map(x => x.id);
}

/** A sentence for a point: one never asked (at random), else the one asked longest ago. */
function pick(drills: Drill[], seen: Map<string, number> | undefined, used: Set<string>, rand: () => number): Drill | null {
  const left = drills.filter(d => !used.has(d.id));
  const fresh = left.filter(d => !seen?.has(d.id));
  if (fresh.length) return fresh[Math.floor(rand() * fresh.length)];
  return left.reduce<Drill | null>((best, d) => (!best || seen!.get(d.id)! < seen!.get(best.id)! ? d : best), null);
}

/** A question for a point (the dojo picks the point with lockedQueue over duePoints); null = no point. */
export function drillFor(content: Content, state: LearnerState, id: string | undefined, rand: () => number = Math.random): Drill | null {
  const drills = id ? openDrills(content, state).get(id) : undefined;
  return drills ? pick(drills, state.grammar.get(id!)?.seen, new Set(), rand) : null;
}

/** Up to `max` grammar questions for a lesson, spread over the due points. */
export function lessonDrills(content: Content, state: LearnerState, now: number, max: number, rand: () => number = Math.random): Drill[] {
  const open = openDrills(content, state);
  const due = duePoints(content, state, now, open);
  const out: Drill[] = [], used = new Set<string>();
  // never more per point than its pool needs
  const room = new Map(due.map(id => [id, Math.max(1, CONFIG.grammar.pool - (state.grammar.get(id)?.pool.n ?? 0))]));
  for (let added = true; added && out.length < max;) {
    added = false;
    for (const id of due) {
      if (out.length >= max || room.get(id)! <= 0) continue;
      const d = pick(open.get(id)!, state.grammar.get(id)?.seen, used, rand);
      if (!d) continue;
      used.add(d.id); room.set(id, room.get(id)! - 1); out.push(d); added = true;
    }
  }
  return out;
}
