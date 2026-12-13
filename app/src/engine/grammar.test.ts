// Grammar points (docs/grammar-dojo.md): pooled reviews, a miss returns the next day with another sentence, the
// lesson mix, and fair grading. Fake clock, small made-up content.
import type { Content, Drill, Exercise, Lesson, Word } from '../content/types';
import type { AppEvent, NewEvent } from './events';
import { nextDayStart, replay } from './state';
import { addEvidence, emptyGrammar, growthShare, drillFor, duePoints, isDue, lessonDrills, openDrills, poolRating } from './grammar';
import { lockedQueue, nextAhead } from './queues';
import { lessonMix } from './queues';
import { exerciseEvents } from './grade';
import { CONFIG } from './config';

const DAY = 864e5;
const T0 = new Date(2026, 11, 10, 18, 0, 0).getTime();
const word = (id: string, forms: string[]): Word =>
  ({ id, it: id, sv: id, pos: 'verb', gender: null, forms, notes: [], tables: null, formInfo: null, taughtIn: null });
const note = (id: string) => ({ id, title: '', text: '' });
const ex = (id: string, over: Partial<Exercise> = {}): Exercise => ({
  id, type: 'gap', after: 'c1', mode: null, prompt: '', context: '', hint: '', sv: null, it: 'Io ___ svedese.', accept: [], common_errors: [],
  options: [
    { it: 'parlo', correct: true, feedback: '', notes: [] },
    { it: 'parli', correct: false, feedback: '', notes: [note('n-are')] },
    { it: 'mangio', correct: false, feedback: '', notes: [] },
  ],
  notes: [], correct: 'Io parlo svedese.', links: ['w-parlare'], card: 'recognise', checked: true, et: null, grammar: ['g-are'], ...over,
});
const lesson = (id: string, over: Partial<Lesson> = {}): Lesson => ({
  id, kind: id.startsWith('E') ? 'filler' : 'core', number: Number(id.slice(1)), theme: id, status: 'draft', scene: '', chapters: [],
  exercises: [], grammar: [], specials: [], vocab: [], newWords: [], hiddenWords: [], dessert: null, ...over,
});
const drills = (point: string, lessonId: string, n: number): Drill[] => Array.from({ length: n }, (_, i) =>
  ({ id: `${point}-${lessonId}-${i}`, point, kind: 'article', lesson: lessonId, it: `___ ${point} ${lessonId} ${i}`, answer: 'il', full: '', sv: '', options: ['il', 'la'] }));
const oldWords = ['o1', 'o2', 'o3', 'o4', 'o5', 'o6'];
const content: Content = {
  schema: 1, version: 'test', persons: [], personsSv: [], tenses: {},
  lessons: [lesson('L001', { exercises: [ex('x1'), ex('x2')] }), lesson('L002'), lesson('L003'), lesson('E004')],
  words: { 'w-parlare': word('w-parlare', ['parlo', 'parli', 'parla']), ...Object.fromEntries(oldWords.map(id => [id, word(id, [id])])) },
  glossary: {}, forms: [],
  grammar: {
    'g-are': { id: 'g-are', title: '', taughtIn: 'L001', drill: 'verb' },
    'g-il': { id: 'g-il', title: '', taughtIn: 'L002', drill: 'article' },
    'g-few': { id: 'g-few', title: '', taughtIn: 'L001', drill: 'article' },
  },
  drills: [...drills('g-are', 'L001', 4), ...drills('g-are', 'L002', 4), ...drills('g-il', 'L002', 8), ...drills('g-few', 'L001', 5)],
  noteGrammar: { 'n-are': 'g-are' },
};

let n = 0;
const log = (ts: number, e: NewEvent): AppEvent => ({ ...e, id: `e${String(++n).padStart(5, '0')}`, ts } as AppEvent);
const pass = (id: string, ts = T0 - DAY) => log(ts, { type: 'lesson-finish', lessonId: id, practice: false, firstTryRight: 1, firstTryChecked: 1, minutes: 5 });
const g = (ts: number, grade: 'ok' | 'wrong' | 'dont-know' | 'almost', drillId = 'd', pointId = 'g-are') => log(ts, { type: 'grammar', pointId, drillId, grade, where: 'dojo' });
const st = (evs: AppEvent[]) => replay(evs, content);
const exEv = (ts: number, over: object = {}) => log(ts, { type: 'exercise', lessonId: 'L001', exerciseId: 'x1', attempt: 1, grade: 'ok', ...over } as NewEvent);

test('a drill opens when its point and its sentence are in passed lessons; a point with under 6 sentences stays out', () => {
  expect([...openDrills(content, st([])).keys()]).toEqual([]);
  expect([...openDrills(content, st([pass('L001')])).keys()]).toEqual([]);          // g-are has 4 of its 8 sentences; g-few only 5
  const open = openDrills(content, st([pass('L001'), pass('L002')]));
  expect([...open.keys()].sort()).toEqual(['g-are', 'g-il']);
  expect(open.get('g-are')!.length).toBe(8);
});

test('four answers close one review, graded on the share right', () => {
  const evs = [0, 1, 2].map(i => g(T0 + i, 'ok', `d${i}`));
  expect(st(evs).grammar.get('g-are')!.card).toBeNull();
  const s = st([...evs, g(T0 + 3, 'ok', 'd3')]).grammar.get('g-are')!;
  expect(s.card!.reps).toBe(1);
  expect(s.pool).toEqual({ n: 0, right: 0 });
  expect(isDue(s, T0 + 60_000)).toBe(false);                                       // not again today
  expect(s.card!.due.getTime() - T0).toBeGreaterThanOrEqual(DAY - 1000);          // whole days, no minutes
  expect([poolRating(4, 4), poolRating(4, 3), poolRating(4, 2)]).toEqual([3, 2, 1]);
  expect(poolRating(20, 18)).toBe(3);
});

test('many right answers between reviews move the memory once, not once each', () => {
  const evs = [0, 1, 2, 3].map(i => g(T0 + i, 'ok'));
  const due = st(evs).grammar.get('g-are')!.card!.due.getTime();
  for (let i = 0; i < 10; i++) evs.push(g(T0 + 3600_000 + i, 'ok'));               // same day, not due
  expect(st(evs).grammar.get('g-are')!.card!.reps).toBe(1);
  evs.push(g(due, 'ok'));                                                          // the first one once due closes it
  expect(st(evs).grammar.get('g-are')!.card!.reps).toBe(2);
});

test('a miss brings the point back the next day without resetting its memory', () => {
  const evs = [0, 1, 2, 3].map(i => g(T0 + i, 'ok'));
  const due = st(evs).grammar.get('g-are')!.card!.due.getTime();
  for (let i = 0; i < 9; i++) evs.push(g(T0 + 1000 + i, 'ok'));
  const before = st(evs).grammar.get('g-are')!.card!.stability;
  evs.push(g(T0 + 5000, 'wrong', 'missed'));
  const s = st(evs).grammar.get('g-are')!;
  expect(s.card!.stability).toBe(before);
  expect(isDue(s, T0 + 6000)).toBe(false);                                         // not today
  expect(due).toBeGreaterThan(nextDayStart(T0) + 12 * 3600_000);
  expect(isDue(s, nextDayStart(T0))).toBe(true);                                   // tomorrow
  evs.push(g(nextDayStart(T0) + 1, 'ok'));                                         // 10 of 11 right = Bra
  const after = st(evs).grammar.get('g-are')!;
  expect(after.card!.lapses).toBe(0);
  expect(isDue(after, nextDayStart(T0) + 2)).toBe(false);
});

test('the sentence just missed is not the one that comes back', () => {
  const evs = [pass('L001'), pass('L002')];
  const missed = drillFor(content, st(evs), duePoints(content, st(evs), T0)[0], () => 0)!;
  evs.push(g(T0, 'wrong', missed.id, missed.point));
  for (let i = 0; i < 20; i++) expect(drillFor(content, st(evs), duePoints(content, st(evs), T0 + DAY)[0], () => i / 20)!.id).not.toBe(missed.id);
});

test('the dojo mixes the points and ends; "Vet inte" puts a point off until tomorrow', () => {
  const evs = [pass('L001'), pass('L002')];
  let t = T0, ahead: string[] = [];
  const order: string[] = [];
  for (let i = 0; i < 30; i++) {   // as GrammarDojoScreen: the three-card rule over the due points
    const q = lockedQueue(duePoints(content, st(evs), t), ahead);
    const d = drillFor(content, st(evs), q[0]);
    if (!d) break;
    order.push(d.point); ahead = nextAhead(q);
    evs.push(g(t, 'ok', d.id, d.point)); t += 1000;
  }
  expect(order).toEqual(['g-are', 'g-il', 'g-are', 'g-il', 'g-are', 'g-il', 'g-are', 'g-il']);
  const dk = [pass('L001'), pass('L002'), g(T0, 'dont-know', 'd', 'g-are')];
  expect(duePoints(content, st(dk), T0 + 1)).toEqual(['g-il']);
  expect(duePoints(content, st(dk), nextDayStart(T0))).toContain('g-are');
  expect(st(dk).grammar.get('g-are')!.total).toBe(0);
});

test('lesson exercises count: right = the point, wrong = only the point the chosen answer is about; practice never', () => {
  const p = (evs: AppEvent[]) => st(evs).grammar.get('g-are');
  expect(p([exEv(T0)])!.right).toBe(1);
  expect(p([exEv(T0, { grade: 'wrong', given: 'parli' })])).toMatchObject({ total: 1, right: 0 });
  expect(p([exEv(T0, { grade: 'wrong', given: 'mangio' })])).toBeUndefined();     // another word: not the grammar's fault
  expect(p([exEv(T0, { attempt: 2 })])).toBeUndefined();
  expect(p([exEv(T0, { practice: true })])).toBeUndefined();
  const wrong = exEv(T0, { grade: 'wrong', given: 'parli' });
  expect(p([wrong, log(T0 + 1, { type: 'override', target: wrong.id })])!.right).toBe(1);
  expect(p([wrong, log(T0 + 1, { type: 'undo', target: wrong.id })])).toBeUndefined();
});

test('undo and "Jag hade rätt" work on a drill; an old log without grammar still replays', () => {
  const miss = g(T0, 'wrong');
  expect(st([miss, log(T0 + 1, { type: 'undo', target: miss.id })]).grammar.size).toBe(0);
  expect(st([miss, log(T0 + 1, { type: 'override', target: miss.id })]).grammar.get('g-are')!.right).toBe(1);
  const { grammar: _g, drills: _d, noteGrammar: _n, ...old } = content;            // content.json from before the dojo
  expect(replay([pass('L001'), exEv(T0)], old as Content).lessons.get('L001')!.passed).toBe(true);
  expect(duePoints(old as Content, replay([pass('L001')], old as Content), T0)).toEqual([]);
  expect(drillFor(old as Content, replay([pass('L001')], old as Content), undefined)).toBeNull();
});

test('a regular lesson takes at most 2 grammar questions and 5 reviews in all; an E lesson takes more', () => {
  const evs = [pass('L001'), pass('L002'), ...oldWords.map(w => log(T0 - 3 * DAY, { type: 'answer', wordId: w, card: 'recognise', rating: 1, source: 'self', where: 'dojo' }))];
  const s = st(evs);
  const core = lessonMix(content.lessons[2], content, s, T0);
  expect(core.drills.length).toBe(2);
  expect(new Set(core.drills.map(d => d.point)).size).toBe(2);
  expect(core.words.length).toBe(3);
  const extra = lessonMix(content.lessons[3], content, s, T0);
  expect([extra.drills.length, extra.words.length]).toEqual([6, 5]);
  expect(new Set(extra.drills.map(d => d.id)).size).toBe(6);
  // nothing open yet: the five reviews are all words, as before
  const none = lessonMix(content.lessons[1], content, st([pass('L001'), ...evs.slice(2)]), T0);
  expect([none.drills.length, none.words.length]).toEqual([0, 5]);
  expect(lessonDrills(content, st([]), T0, 2)).toEqual([]);
});

test('fair grading: a wrong form of the right word is not a forgotten word; a lucky pick counts only for a new word', () => {
  const x = ex('x1');
  const run = (grade: 'ok' | 'wrong', given: string, has: boolean) =>
    exerciseEvents('L001', x, { grade, attempt: 1, given }, content, false, () => has).filter(e => e.type === 'answer');
  expect(run('wrong', 'parli', true)).toEqual([]);                                 // the grammar's mistake
  expect(run('wrong', 'mangio', true)).toMatchObject([{ wordId: 'w-parlare', rating: 1 }]);
  expect(run('ok', 'parlo', true)).toEqual([]);
  expect(run('ok', 'parlo', false)).toMatchObject([{ rating: 3 }]);
});

test('core verbs (2026-12-13: slow 0.4, medium 0.7): the same right answers make a slower point grow less and come back sooner; a miss is the same', () => {
  const t0 = Date.UTC(2026, 11, 1, 10);
  const run = (growth: number, credit: number) => {
    const pt = emptyGrammar('g-x', growth);
    let ts = t0;
    const days: number[] = [];
    for (let r = 0; r < 4; r++) {                       // each review on the day the point falls due
      for (let i = 0; i < CONFIG.grammar.pool; i++) addEvidence(pt, ts + i, credit);
      days.push(pt.card!.scheduled_days);
      ts = Math.max(pt.card!.due.getTime(), ts + 864e5);
    }
    return Object.assign(pt.card!, { days });
  };
  const core = run(growthShare('slow'), 1), medium = run(growthShare('medium'), 1), plain = run(growthShare(), 1);
  // measured 2026-12-13, four right reviews each on its due day: slow 1, 3, 8, 18 days; medium 1, 5, 18, 55; normal 2, 11, 46, 163
  expect(core.stability).toBeLessThan(medium.stability);
  expect(medium.stability).toBeLessThan(plain.stability);
  expect(core.due.getTime()).toBeLessThan(medium.due.getTime());
  expect(medium.due.getTime()).toBeLessThan(plain.due.getTime());
  expect(core.scheduled_days).toBeGreaterThanOrEqual(1);
  const coreMiss = run(growthShare('slow'), 0), plainMiss = run(1, 0);
  expect(coreMiss.stability).toBe(plainMiss.stability);
});
