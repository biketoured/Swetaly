// "Lägg till fler ord" (Edvard, 2026-12-10): hidden words = known words + side words of started lessons; one
// random word per press; allowed while the words due within 3 days are fewer than 15% of the words with a card.
import type { Content, Lesson, Word } from '../content/types';
import type { AppEvent, NewEvent } from './events';
import { replay } from './state';
import { dojoQueue, hiddenPool, moreWords } from './queues';
import { shownWords } from './summary';

const DAY = 864e5;
const T0 = new Date(2026, 0, 5, 18, 0, 0).getTime();
const word = (id: string): Word =>
  ({ id, it: id, sv: id, pos: 'noun', gender: null, forms: [id], notes: [], tables: null, formInfo: null, taughtIn: null });
const lesson = (id: string, newWords: string[], hiddenWords: string[]): Lesson => ({
  id, kind: 'core', number: Number(id.slice(1)), theme: id, status: 'draft', scene: '', chapters: [], exercises: [],
  grammar: [], specials: [], vocab: [], newWords, hiddenWords, dessert: null,
});
const newIds = Array.from({ length: 20 }, (_, i) => `n-${i}`);
const content: Content = {
  schema: 1, version: 'test', persons: [], personsSv: [], tenses: {},
  lessons: [lesson('L001', newIds, ['h-a', 'h-b', 'h-shared']), lesson('L002', [], ['h-c', 'h-shared'])],
  words: Object.fromEntries([...newIds, 'h-a', 'h-b', 'h-c', 'h-shared'].map(id => [id, word(id)])), glossary: {}, forms: [],
};

let n = 0;
const ev = (ts: number, e: NewEvent): AppEvent => ({ ...e, id: `e${String(++n).padStart(6, '0')}`, ts } as AppEvent);
const answer = (ts: number, wordId: string, rating: 1 | 2 | 3 | 4) =>
  ev(ts, { type: 'answer', wordId, card: 'recognise', rating, source: 'self', where: 'lesson', lessonId: 'L001' });

test('the pool holds the hidden words of started lessons only, without repeats or met words', () => {
  expect(hiddenPool(content, replay([], content))).toEqual([]);                      // no lesson started
  const evs = [ev(T0, { type: 'lesson-start', lessonId: 'L001', practice: false })];
  expect(hiddenPool(content, replay(evs, content))).toEqual(['h-a', 'h-b', 'h-shared']);
  evs.push(ev(T0, { type: 'lesson-start', lessonId: 'L002', practice: false }));
  expect(hiddenPool(content, replay(evs, content))).toEqual(['h-a', 'h-b', 'h-shared', 'h-c']);
  evs.push(ev(T0 + 1, { type: 'add', wordId: 'h-b' }), ev(T0 + 1, { type: 'known', wordId: 'h-c' }));
  expect(hiddenPool(content, replay(evs, content))).toEqual(['h-a', 'h-shared']);
  // a practice replay of a lesson does not start it
  expect(hiddenPool(content, replay([ev(T0, { type: 'lesson-start', lessonId: 'L001', practice: true })], content))).toEqual([]);
});

test('an extra lesson adds nothing to the pool or to the words met (Edvard, 2026-12-22)', () => {
  const extra: Content = { ...content, lessons: [{ ...lesson('E004', [], ['h-a']), kind: 'filler' }] };
  const evs = [
    ev(T0, { type: 'lesson-start', lessonId: 'E004', practice: false }),
    ev(T0 + 1, { type: 'lesson-finish', lessonId: 'E004', practice: false, firstTryRight: 1, firstTryChecked: 1, minutes: 5 }),
  ];
  const s = replay(evs, extra);
  expect(s.lessons.get('E004')?.finished).toBeTruthy();
  expect(hiddenPool(extra, s)).toEqual([]);
  expect([...shownWords(extra, s)]).toEqual([]);
});

test('an added word is a new recognition card, shown first in the dojo, and listed as met', () => {
  const evs = [
    ev(T0, { type: 'lesson-start', lessonId: 'L001', practice: false }),
    answer(T0 - 9 * DAY, 'n-0', 4),                                  // a due review
    ev(T0, { type: 'add', wordId: 'h-a' }),
  ];
  const s = replay(evs, content);
  const w = s.words.get('h-a')!;
  expect(w.recognise!.reps).toBe(0);
  expect(w.addedAt).toBe(T0);
  expect(w.metAt).toBe(T0);
  expect(dojoQueue(content, s, T0 + 1000)).toEqual(['h-a', 'n-0']);
  // answered once, it is an ordinary card
  const s2 = replay([...evs, ev(T0 + 2000, { type: 'answer', wordId: 'h-a', card: 'recognise', rating: 3, source: 'self', where: 'dojo' })], content);
  expect(s2.words.get('h-a')!.recognise!.reps).toBe(1);
  // undo removes it again
  const s3 = replay([...evs, ev(T0 + 2000, { type: 'undo', target: evs[2].id })], content);
  expect(s3.words.has('h-a')).toBe(false);
});

test('the 15% rule: due within 3 days must be under 15% of the words with a card; an unanswered add counts as due', () => {
  // 20 words learned with Lätt yesterday: due in about 8 days, so none due within 3 days
  const base = [ev(T0 - DAY, { type: 'lesson-start', lessonId: 'L001', practice: false }),
    ...newIds.map(id => answer(T0 - DAY, id, 4))];
  const at = (evs: AppEvent[], t: number) => moreWords(content, replay(evs, content), t);
  const m0 = at(base, T0);
  expect(m0).toMatchObject({ cards: 20, due: 0, allowed: true, pool: 3 });

  // two words due within 3 days (2 < 15% of 20 = 3): allowed; three due: blocked
  const two = [...base, answer(T0 - 1000, 'n-0', 1), answer(T0 - 1000, 'n-1', 1)];
  expect(at(two, T0)).toMatchObject({ due: 2, allowed: true });
  const three = [...two, answer(T0 - 1000, 'n-2', 1)];
  expect(at(three, T0)).toMatchObject({ due: 3, allowed: false });

  // adding: each unanswered added word counts as due and as a card
  const added = [...two, ev(T0, { type: 'add', wordId: 'h-a' })];
  expect(at(added, T0)).toMatchObject({ cards: 21, due: 3, allowed: true });        // 3 < 3.15
  const added2 = [...added, ev(T0, { type: 'add', wordId: 'h-b' })];
  expect(at(added2, T0)).toMatchObject({ cards: 22, due: 4, allowed: false });      // 4 ≥ 3.3

  // known-tagged words are not counted as due
  expect(at([...three, ev(T0, { type: 'known', wordId: 'n-2' })], T0)).toMatchObject({ due: 2, allowed: true });

  // the pool empty: never allowed
  const all = [...base, ...['h-a', 'h-b', 'h-shared'].map(id => ev(T0, { type: 'add', wordId: id }))];
  expect(at(all, T0)).toMatchObject({ pool: 0, allowed: false });
});
