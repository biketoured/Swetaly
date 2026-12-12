// Engine tests with a fake clock: replay, levels, the dojo, lesson reviews, unlocking and grading.
import type { Content, Lesson, Exercise, Word } from '../content/types';
import { newId, type AppEvent, type NewEvent } from './events';
import { replay, nextDayStart } from './state';
import { recognitionLevel, productionLevel, isKnown, isLeech, lapses } from './levels';
import { dojoQueue, lessonReviews, lockedQueue, nextAhead, openLessons, nextLesson, passes } from './queues';
import { exerciseEvents, firstTryScore } from './grade';

const DAY = 864e5;
const T0 = new Date(2026, 11, 10, 18, 0, 0).getTime();   // 10 Dec 2026, 18:00 local

const word = (id: string, it: string, forms = [it]): Word =>
  ({ id, it, sv: id, pos: 'noun', gender: null, forms, notes: [], tables: null, formInfo: null, taughtIn: null });
const ex = (id: string, type: Exercise['type'], links: string[], extra: Partial<Exercise> = {}): Exercise => ({
  id, type, after: 'c1', mode: null, prompt: '', context: '', hint: '', sv: null, it: null, accept: [], common_errors: [],
  options: [], notes: [], correct: '', links, card: type === 'translate' ? 'produce' : type === 'speak' ? null : 'recognise',
  checked: type !== 'speak', et: null, ...extra,
});
const lesson = (id: string, newWords: string[], kind: 'core' | 'filler' = 'core', hiddenWords: string[] = []): Lesson => ({
  id, kind, number: Number(id.slice(1)), theme: id, status: 'draft', scene: '', chapters: [], exercises: [], grammar: [],
  specials: [], vocab: [], newWords, hiddenWords, dessert: null,
});
const content: Content = {
  schema: 1, version: 'test', persons: [], personsSv: [], tenses: {},
  lessons: [lesson('L001', ['w-a', 'w-b']), lesson('L002', ['w-c']), lesson('E004', [], 'filler'), lesson('L005', ['w-d'])],
  words: { 'w-a': word('w-a', 'acqua'), 'w-b': word('w-b', 'fame'), 'w-c': word('w-c', 'caffè', ['caffè']), 'w-d': word('w-d', 'nonna') },
  glossary: {}, forms: [],
};

let n = 0;
const log = (ts: number, e: NewEvent): AppEvent => ({ ...e, id: `e${++n}`, ts } as AppEvent);
const ans = (ts: number, wordId: string, rating: 1 | 2 | 3 | 4, card: 'recognise' | 'produce' = 'recognise', source: 'auto' | 'self' = 'self') =>
  log(ts, { type: 'answer', wordId, card, rating, source, where: 'dojo' });

test('the learning day starts at 04:00', () => {
  expect(new Date(nextDayStart(T0)).getHours()).toBe(4);
  expect(nextDayStart(T0) - T0).toBe(10 * 3600_000);                       // 18:00 → 04:00 next day
  const early = new Date(2026, 11, 10, 2, 0).getTime();
  expect(new Date(nextDayStart(early)).getDate()).toBe(10);               // 02:00 still belongs to the day before
});

test('replay is deterministic and ignores undone events and practice answers', () => {
  const evs = [ans(T0, 'w-a', 3), ans(T0 + 60_000, 'w-a', 1)];
  const s1 = replay(evs, content), s2 = replay([...evs].reverse(), content);
  expect(s1.words.get('w-a')!.recognise).toEqual(s2.words.get('w-a')!.recognise);
  const undo = log(T0 + 120_000, { type: 'undo', target: evs[1].id });
  const s3 = replay([...evs, undo], content);
  expect(s3.words.get('w-a')!.recognise!.reps).toBe(1);
  const practice = log(T0, { type: 'answer', wordId: 'w-b', card: 'recognise', rating: 4, source: 'self', where: 'lesson', practice: true });
  expect(replay([practice], content).words.has('w-b')).toBe(false);
});

test('igen, igen, lätt ends with a higher difficulty than one svårt (every same-day answer counts)', () => {
  const s = replay([ans(T0, 'w-a', 1), ans(T0 + 120_000, 'w-a', 1), ans(T0 + 240_000, 'w-a', 4), ans(T0, 'w-b', 2)], content);
  expect(s.words.get('w-a')!.recognise!.difficulty).toBeGreaterThan(s.words.get('w-b')!.recognise!.difficulty);
});

test('"Jag hade rätt" turns an Igen into Bra; answers for removed words are ignored', () => {
  const wrong = log(T0, { type: 'answer', wordId: 'w-a', card: 'produce', rating: 1, source: 'auto', where: 'lesson' });
  const ov = log(T0 + 1000, { type: 'override', target: wrong.id });
  const s = replay([wrong, ov, ans(T0, 'w-gone', 3)], content);
  expect(s.words.get('w-a')!.produce!.lapses).toBe(0);
  expect(s.words.get('w-a')!.produceCheckedOk).toBe(true);
  expect(s.words.has('w-gone')).toBe(false);
});

test('känt needs 21 days of recognition stability, or the "already know" tag; undo removes the tag', () => {
  let evs: AppEvent[] = [ans(T0, 'w-a', 3)];
  expect(recognitionLevel(replay(evs, content).words.get('w-a')!)).toBe(0);
  // review on each due date with Bra until stability passes 21 days
  let t = T0;
  for (let i = 0; i < 12 && !isKnown(replay(evs, content).words.get('w-a')!); i++) {
    t = replay(evs, content).words.get('w-a')!.recognise!.due.getTime();
    evs = [...evs, ans(t, 'w-a', 3)];
  }
  const w = replay(evs, content).words.get('w-a')!;
  expect(w.recognise!.stability).toBeGreaterThanOrEqual(21);
  expect(isKnown(w)).toBe(true);
  const tagged = [ans(T0, 'w-b', 1), log(T0 + 1, { type: 'known', wordId: 'w-b' })];
  expect(isKnown(replay(tagged, content).words.get('w-b')!)).toBe(true);
  expect(isKnown(replay([...tagged, log(T0 + 2, { type: 'unknown', wordId: 'w-b' })], content).words.get('w-b')!)).toBe(false);
});

test('production is capped at the recognition level, and bemästrat needs a checked answer', () => {
  // Production answered Lätt many times (self-rated) but recognition only once.
  const evs = [ans(T0, 'w-a', 3)];
  let t = T0;
  for (let i = 0; i < 6; i++) { evs.push(ans(t, 'w-a', 4, 'produce', 'self')); t += 60 * DAY; }
  const w = replay(evs, content).words.get('w-a')!;
  expect(w.produce!.stability).toBeGreaterThan(21);
  expect(productionLevel(w)).toBe(recognitionLevel(w));
  const tagged = replay([...evs, log(t, { type: 'known', wordId: 'w-a' })], content).words.get('w-a')!;
  expect(productionLevel(tagged)).toBe(2);   // ● needs a checked correct production answer, self-ratings stop at ◑
});

test('a word forgotten 8 times after learning it is a leech, 7 times is not', () => {
  const evs: AppEvent[] = [];
  let t = T0;
  evs.push(ans(t, 'w-a', 3));
  let leechAfter7: boolean | null = null;
  for (let i = 0; i < 8; i++) {
    if (i === 7) leechAfter7 = isLeech(replay(evs, content).words.get('w-a')!);
    t = replay(evs, content).words.get('w-a')!.recognise!.due.getTime() + DAY;   // answered in review…
    evs.push(ans(t, 'w-a', 3));
    t += DAY * 3; evs.push(ans(t, 'w-a', 1));                                     // …then forgotten
  }
  const w = replay(evs, content).words.get('w-a')!;
  expect(leechAfter7).toBe(false);
  expect(lapses(w)).toBeGreaterThanOrEqual(8);
  expect(isLeech(w)).toBe(true);
  expect(isLeech(replay([ans(T0, 'w-b', 1)], content).words.get('w-b')!)).toBe(false);
});

test('"Vet inte" changes no memory estimate but brings the word back the next day', () => {
  const s = replay([ans(T0, 'w-a', 4), log(T0 + 1000, { type: 'dont-know', wordId: 'w-a', card: 'recognise', where: 'lesson' })], content);
  const c = s.words.get('w-a')!.recognise!;
  expect(c.reps).toBe(1);
  expect(c.due.getTime()).toBe(nextDayStart(T0));
});

test('the dojo shows due recognition cards, never "already known" words, and Igen comes back the same session', () => {
  const evs = [ans(T0, 'w-a', 1), ans(T0, 'w-b', 3), ans(T0, 'w-c', 3), log(T0 + 1, { type: 'known', wordId: 'w-c' })];
  const q = dojoQueue(content, replay(evs, content), T0 + 60_000);
  expect(q[0]).toBe('w-a');            // learning card after Igen: due within minutes
  expect(q).not.toContain('w-c');      // tagged known: removed from the dojo
  const later = dojoQueue(content, replay(evs, content), T0 + 5 * DAY);
  expect(later).toContain('w-b');
});

test('the three-card rule: the next three stay put; a card answered again goes fourth at the earliest', () => {
  expect(lockedQueue(['x', 'a', 'b', 'c', 'd'], ['a', 'b', 'c'])).toEqual(['a', 'b', 'c', 'x', 'd']);   // x is urgent, still 4th
  expect(lockedQueue(['a', 'x'], ['a'])).toEqual(['a', 'x']);          // only one other card left: after it
  expect(lockedQueue(['x'], [])).toEqual(['x']);                       // the last card: shown again at once
  expect(lockedQueue(['b', 'x'], ['a', 'b'])).toEqual(['b', 'x']);     // a locked card no longer due drops out
  expect(nextAhead(['now', 'a', 'b', 'c', 'd'])).toEqual(['a', 'b', 'c']);
});

test('in the dojo, a word falling due cannot jump in front of the three locked cards', () => {
  const evs = [ans(T0 - 9 * DAY, 'w-b', 4), ans(T0 - 9 * DAY, 'w-c', 4), ans(T0 - 9 * DAY, 'w-d', 4), ans(T0, 'w-a', 1)];
  let q = dojoQueue(content, replay(evs, content), T0 + 1000);
  expect(q.slice(0, 3).sort()).toEqual(['w-b', 'w-c', 'w-d']);   // three due reviews, then w-a (due in a minute)
  expect(q[3]).toBe('w-a');
  const shown = q[0], ahead = nextAhead(q);
  evs.push(ans(T0 + 120_000, shown, 3));                                // two minutes later w-a is due and first in dojoQueue
  expect(dojoQueue(content, replay(evs, content), T0 + 120_000)[0]).toBe('w-a');
  q = lockedQueue(dojoQueue(content, replay(evs, content), T0 + 120_000), ahead);
  expect(q).toEqual(ahead);                                             // …but the two reviews locked before it stay first
  // the next card answered Igen: only two others are left, so it comes after them
  const again = q[0], ahead2 = nextAhead(q);
  evs.push(ans(T0 + 130_000, again, 1));
  q = lockedQueue(dojoQueue(content, replay(evs, content), T0 + 130_000), ahead2);
  expect(q).toEqual([...ahead2, again]);
});

test('in the dojo, a word just answered Igen comes back after the other due words, not straight away', () => {
  const evs = [ans(T0 - 9 * DAY, 'w-b', 4), ans(T0 - 9 * DAY, 'w-c', 4), ans(T0, 'w-a', 1)];   // Lätt ≈ 8 days
  const q = dojoQueue(content, replay(evs, content), T0 + 1000);   // w-a due in about a minute; w-b, w-c are due reviews
  expect(q.slice(0, 2).sort()).toEqual(['w-b', 'w-c']);
  expect(q[2]).toBe('w-a');
  expect(dojoQueue(content, replay(evs, content), T0 + 15 * 60_000)[0]).toBe('w-a');   // once due, it comes first
});

test('event ids made in the same millisecond sort in creation order', () => {
  const ids = Array.from({ length: 80 }, () => newId(T0));
  expect([...ids].sort()).toEqual(ids);
});

test('lesson reviews: 3–5 due old words, by stage, never the lesson\'s own new words', () => {
  const evs = [ans(T0, 'w-a', 3), ans(T0, 'w-b', 3), ans(T0, 'w-c', 3), log(T0, { type: 'known', wordId: 'w-c' }), ans(T0, 'w-d', 3)];
  const s = replay(evs, content);
  const items = lessonReviews(content.lessons[3], content, s, T0 + 10 * DAY);   // L005 teaches w-d
  expect(items.map(i => i.wordId).sort()).toEqual(['w-a', 'w-b', 'w-c']);
  expect(items.find(i => i.wordId === 'w-c')!.card).toBe('produce');           // känt → checked production
  expect(items.find(i => i.wordId === 'w-a')!.card).toBe('recognise');
  // Words answered Lätt are in review with an interval of days: not due a minute later. The known word
  // without a production card is due for production at once.
  const easy = replay([ans(T0, 'w-a', 4), ans(T0, 'w-b', 4), ans(T0, 'w-c', 3), log(T0, { type: 'known', wordId: 'w-c' })], content);
  expect(lessonReviews(content.lessons[3], content, easy, T0 + 60_000)).toEqual([{ wordId: 'w-c', card: 'produce' }]);
});

test('lessons open in order on a 60% pass; an E lesson opens when the lesson before it is passed', () => {
  const finish = (id: string, right: number, of: number) => log(T0, { type: 'lesson-finish', lessonId: id, practice: false, firstTryRight: right, firstTryChecked: of, minutes: 8 });
  expect([...openLessons(content, replay([], content))]).toEqual(['L001']);
  expect(openLessons(content, replay([finish('L001', 5, 10)], content)).has('L002')).toBe(false);   // 50% < 60%
  const s = replay([finish('L001', 6, 10), finish('L002', 7, 10)], content);
  expect([...openLessons(content, s)].sort()).toEqual(['E004', 'L001', 'L002', 'L005']);
  expect(nextLesson(content, s)!.id).toBe('L005');
  expect(passes(3, 5)).toBe(true);
  expect(passes(2, 5)).toBe(false);
  const practice = log(T0, { type: 'lesson-finish', lessonId: 'L001', practice: true, firstTryRight: 0, firstTryChecked: 10, minutes: 5 });
  expect(replay([finish('L001', 6, 10), practice], content).lessons.get('L001')!.passed).toBe(true);
});

test('grading: each linked word of a typed sentence is graded on its own; Vet inte is neutral', () => {
  const tr = ex('x1', 'translate', ['w-b', 'w-a'], { it: 'Ho fame e acqua' });
  const evs = exerciseEvents('L001', tr, { grade: 'wrong', attempt: 1, given: 'ho fame' }, content, false);
  expect(evs[0]).toMatchObject({ type: 'exercise', grade: 'wrong', attempt: 1 });
  expect(evs.slice(1)).toMatchObject([{ wordId: 'w-b', rating: 3, card: 'produce' }, { wordId: 'w-a', rating: 1 }]);
  const dk = exerciseEvents('L001', ex('x2', 'choice', ['w-a']), { grade: 'dont-know', attempt: 1 }, content, false);
  expect(dk[1]).toMatchObject({ type: 'dont-know', wordId: 'w-a' });
  expect(exerciseEvents('L001', ex('x3', 'speak', ['w-a']), { grade: 'ok', attempt: 1 }, content, false)).toEqual([]);
  expect(firstTryScore([...evs, ...dk, { type: 'exercise', attempt: 2, grade: 'ok' }])).toEqual({ right: 0, checked: 2 });
});
