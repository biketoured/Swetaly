// FSRS over weeks with a fake clock (Edvard, 2026-12-10): schedules must hold over weeks of daily use, there is
// no daily cap (every due word is offered), and while the app is unused the memories keep fading, so the learner
// comes back to a pile of due words. A full simulated learner over months comes later.
import type { Content, Word } from '../content/types';
import type { AppEvent, NewEvent } from './events';
import { replay } from './state';
import { dojoQueue, dojoBacklog } from './queues';
import { recall } from './fsrs';

const DAY = 864e5;
const T0 = new Date(2026, 0, 5, 18, 0, 0).getTime();   // Monday 5 Jan 2026, 18:00 local
const N = 20;
const ids = Array.from({ length: N }, (_, i) => `w-${i}`);
const word = (id: string): Word =>
  ({ id, it: id, sv: id, pos: 'noun', gender: null, forms: [id], notes: [], tables: null, formInfo: null, taughtIn: null });
const content: Content = {
  schema: 1, version: 'test', persons: [], personsSv: [], tenses: {}, lessons: [],
  words: Object.fromEntries(ids.map(id => [id, word(id)])), glossary: {}, forms: [],
};

let n = 0;
const ev = (ts: number, e: NewEvent): AppEvent => ({ ...e, id: `e${String(++n).padStart(6, '0')}`, ts } as AppEvent);
const answer = (ts: number, wordId: string, rating: 1 | 2 | 3 | 4) =>
  ev(ts, { type: 'answer', wordId, card: 'recognise', rating, source: 'self', where: 'dojo' });

/** One dojo session: answer whatever the dojo offers until it is empty, one answer a minute.
 *  rate() decides the answer; returns how many answers were given. */
function session(evs: AppEvent[], start: number, rate: (wordId: string, k: number) => 1 | 2 | 3 | 4): number {
  let t = start, k = 0;
  for (; k < 500; k++) {
    const q = dojoQueue(content, replay(evs, content), t);
    if (!q.length) break;
    evs.push(answer(t, q[0], rate(q[0], k)));
    t += 60_000;
  }
  if (k === 500) throw new Error('the dojo never emptied');
  return k;
}

/** Day 0: all words met in a lesson and answered Bra. */
function learnAll(): AppEvent[] {
  const evs: AppEvent[] = [];
  ids.forEach((id, i) => evs.push(answer(T0 + i * 30_000, id, 3)));
  return evs;
}

test('recall is a number between 0 and 1 (guards a ts-fsrs update that would return text)', () => {
  const s = replay(learnAll(), content);
  const r = recall(s.words.get('w-0')!.recognise!, T0 + 3 * DAY);
  expect(typeof r).toBe('number');
  expect(r).toBeGreaterThan(0);
  expect(r).toBeLessThan(1);
});

test('eight weeks of daily dojo: intervals grow, the daily load falls, a forgotten word comes back sooner', () => {
  const evs = learnAll();
  const perDay: number[] = [];
  let forgotOn: number | null = null;
  for (let d = 0; d < 56; d++) {
    // w-0 is always answered Bra; w-1 is forgotten (Igen) once, at its first review from day 10 (day 13), then Bra.
    perDay.push(session(evs, T0 + d * DAY + 60_000, id => {
      if (id === 'w-1' && !forgotOn && d >= 10) { forgotOn = d; return 1; }
      return 3;
    }));
  }
  const s = replay(evs, content);

  // intervals between w-0's reviews grow. Measured 2026-12-10 with ts-fsrs 6 defaults at 90% retention:
  // all-Bra reviews fall on day 0, 2, 13, then 59 (the 10-minute learning step is taken at once, because the
  // dojo shows learning cards up to 20 minutes early when nothing else is due, as Anki does).
  const t0 = evs.filter(e => e.type === 'answer' && e.wordId === 'w-0').map(e => e.ts);
  const gaps = t0.slice(1).map((t, i) => Math.round((t - t0[i]) / DAY));
  for (let i = 1; i < gaps.length; i++) expect(gaps[i]).toBeGreaterThanOrEqual(gaps[i - 1]);
  const c0 = s.words.get('w-0')!.recognise!;
  expect((c0.due.getTime() - t0.at(-1)!) / DAY).toBeGreaterThanOrEqual(30);   // the next gap is a month or more
  expect(c0.stability).toBeGreaterThan(21);                                    // känt by stability

  // the daily load in week 8 is lower than in week 1
  const week = (w: number) => perDay.slice(w * 7, w * 7 + 7).reduce((a, b) => a + b, 0);
  expect(week(7)).toBeLessThan(week(0));

  // w-1 was forgotten once: it has a lapse, it came back within days (not w-0's weeks), and its stability is below w-0's
  expect(forgotOn).toBe(13);
  expect(s.words.get('w-1')!.recognise!.lapses).toBe(1);
  const t1 = evs.filter(e => e.type === 'answer' && e.wordId === 'w-1' && e.ts > T0 + 14 * DAY).map(e => e.ts);
  expect((t1[0] - (T0 + 13 * DAY)) / DAY).toBeLessThan(10);
  expect(s.words.get('w-1')!.recognise!.stability).toBeLessThan(s.words.get('w-0')!.recognise!.stability);

  // every session ended with the dojo empty: no cap held anything back
  expect(dojoQueue(content, s, T0 + 55 * DAY + 3600_000)).toEqual([]);
});

test('a two-month break: memories keep fading, and every overdue word is offered on return (no cap)', () => {
  const evs = learnAll();
  for (let d = 0; d < 14; d++) session(evs, T0 + d * DAY + 60_000, () => 3);
  const last = T0 + 13 * DAY + 3600_000;
  // After two weeks of all-Bra, the next reviews fall around day 59 (see above), so a 30-day break would
  // leave nothing due; 60 days away (a summer) makes every word overdue.
  const back = T0 + 74 * DAY;
  const s = replay(evs, content);

  for (const id of ids) {
    const c = s.words.get(id)!.recognise!;
    expect(recall(c, back)).toBeLessThan(recall(c, last));             // fading while the app is unused
  }
  const overdue = ids.filter(id => s.words.get(id)!.recognise!.due.getTime() <= back);
  expect(overdue.length).toBe(N);                                       // all 20 are due after a month away
  const q = dojoQueue(content, s, back);
  expect(q.length).toBe(N);                                             // the whole pile is offered
  expect(dojoBacklog(content, s, back)).toBe(N);
  const r = q.map(id => recall(s.words.get(id)!.recognise!, back));
  for (let i = 1; i < r.length; i++) expect(r[i]).toBeGreaterThanOrEqual(r[i - 1]);   // least remembered first
});
