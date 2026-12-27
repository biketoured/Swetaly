// The writing dojo (max 15 words a day), and words met in a lesson that was left early (A4). Edvard, 2026-12-11.
import type { Content, Lesson, Word } from '../content/types';
import type { AppEvent, NewEvent } from './events';
import { nextDayStart, replay } from './state';
import { dojoQueue, lessonReviews, writeQueue } from './queues';

const DAY = 864e5;
const T0 = new Date(2026, 11, 10, 18, 0, 0).getTime();
const ids = Array.from({ length: 20 }, (_, i) => `w${String(i).padStart(2, '0')}`);
const word = (id: string, over: Partial<Word> = {}): Word =>
  ({ id, it: id, sv: id, pos: 'noun', gender: null, forms: [id], notes: [], tables: null, formInfo: null, taughtIn: 'L001', ...over });
const lesson: Lesson = { id: 'L001', kind: 'core', number: 1, theme: '', status: 'draft', scene: '', chapters: [], exercises: [], grammar: [], specials: [], vocab: [], newWords: [], hiddenWords: [], dessert: null };
const content: Content = {
  schema: 1, version: 't', persons: [], personsSv: [], tenses: {}, lessons: [lesson],
  words: Object.fromEntries([...ids.map(id => [id, word(id)]), ['never', word('never', { prompt: null })]]), glossary: {}, forms: [],
};
let n = 0;
const log = (ts: number, e: NewEvent): AppEvent => ({ ...e, id: `e${String(++n).padStart(5, '0')}`, ts } as AppEvent);
const see = (ts: number, wordId: string) => log(ts, { type: 'answer', wordId, card: 'recognise', rating: 3, source: 'self', where: 'dojo' });
const write = (ts: number, wordId: string, rating: 1 | 2 | 3 = 3) => log(ts, { type: 'answer', wordId, card: 'produce', rating, source: 'auto', where: 'dojo' });
const q = (evs: AppEvent[], now: number) => writeQueue(content, replay(evs, content), now);
/** Recognised right three times over two weeks: well past 10 days' stability. */
const well = (id: string) => [see(T0 - 15 * DAY, id), see(T0 - 13 * DAY, id), see(T0 - 1 * DAY, id)];

test('a word enters the writing dojo only when it is recognised well', () => {
  expect(q([see(T0 - DAY, 'w00')], T0).queue).toEqual([]);
  expect(q(well('w00'), T0).queue).toEqual(['w00']);
  expect(q(well('never'), T0).queue).toEqual([]);                                  // no prompt: never asked
  expect(q([...well('w00'), log(T0, { type: 'known', wordId: 'w00' })], T0).queue).toEqual([]);
});

test('at most 15 different words a day; the rest wait for tomorrow', () => {
  const evs = ids.flatMap(well);
  expect(q(evs, T0).queue.length).toBe(15);
  const first = q(evs, T0).queue;
  first.forEach((id, i) => evs.push(write(T0 + i * 1000, id)));
  const after = q(evs, T0 + 60_000);
  expect(after).toEqual({ queue: [], today: 15 });
  expect(q(evs, T0 + 5 * 3600_000).queue).toEqual([]);                             // not again later the same evening
  expect(q(evs, nextDayStart(T0)).queue.length).toBeGreaterThanOrEqual(5);         // the five that waited
});

test('a right word is done for the day, a wrong one comes back last, "Vet inte" waits until tomorrow', () => {
  const evs = ['w00', 'w01', 'w02'].flatMap(well);
  expect(q([...evs, write(T0, 'w00')], T0 + 1).queue).toEqual(['w01', 'w02']);
  const miss = write(T0, 'w00', 1);
  expect(q([...evs, miss], T0 + 1)).toEqual({ queue: ['w01', 'w02', 'w00'], today: 1 });
  expect(q([...evs, miss, write(T0 + 5, 'w00')], T0 + 9)).toEqual({ queue: ['w01', 'w02'], today: 1 });   // counted once
  expect(q([...evs, miss, log(T0 + 5, { type: 'override', target: miss.id })], T0 + 9).queue).toEqual(['w01', 'w02']);
  expect(q([...evs, miss, log(T0 + 5, { type: 'undo', target: miss.id })], T0 + 9)).toMatchObject({ today: 0 });
  const dk = [...evs, log(T0, { type: 'dont-know', wordId: 'w00', card: 'produce', where: 'dojo' })];
  expect(q(dk, T0 + 1)).toEqual({ queue: ['w01', 'w02'], today: 1 });
  expect(q(dk, nextDayStart(T0)).queue).toContain('w00');
});

test('due words come before words never written', () => {
  const evs = [...ids.flatMap(well), write(T0 - 3 * DAY, 'w19', 1)];
  expect(q(evs, T0).queue[0]).toBe('w19');
});

test('a word without a prompt is never asked for in Italian in a lesson either', () => {
  const many = Array.from({ length: 6 }, (_, i) => see(T0 - (200 - i * 30) * DAY, 'never'));
  expect(lessonReviews(lesson, content, replay(many, content), T0 + 400 * DAY)).toEqual([{ wordId: 'never', card: 'recognise' }]);
});

test('A4: a word met in a lesson that was left early reaches the dojo the next day', () => {
  for (const e of [
    log(T0, { type: 'dont-know', wordId: 'w00', card: 'produce', where: 'lesson', lessonId: 'L001' }),
    log(T0, { type: 'answer', wordId: 'w00', card: 'produce', rating: 1, source: 'auto', where: 'lesson', lessonId: 'L001' }),
    log(T0, { type: 'dont-know', wordId: 'w00', card: 'recognise', where: 'lesson', lessonId: 'L001' }),
  ]) {
    const s = replay([e], content);
    expect(dojoQueue(content, s, T0 + 1000)).toEqual([]);                          // the lesson may still be going on
    expect(dojoQueue(content, s, nextDayStart(T0))).toEqual(['w00']);
  }
  const done = replay([log(T0, { type: 'dont-know', wordId: 'w00', card: 'produce', where: 'lesson' }), see(T0 + 1000, 'w00'), see(T0 + 2000, 'w00')], content);
  expect(dojoQueue(content, done, nextDayStart(T0))).toEqual([]);                  // the word round gave it a normal card
});
