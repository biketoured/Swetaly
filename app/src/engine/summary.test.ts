// The lesson-end numbers (summary.ts) and the right answers per skill they read (state.ts answers).
import type { Content, Lesson, Exercise, Word } from '../content/types';
import type { AppEvent, NewEvent } from './events';
import { replay } from './state';
import { snapshot, shownWords, weightedScore } from './summary';
import { firstTryScore } from './grade';
import { CONFIG } from './config';

const T0 = new Date(2026, 11, 10, 18, 0, 0).getTime();
const word = (id: string, lemma: string, rank: number | null, pm: number): Word =>
  ({ id, it: lemma, sv: id, pos: 'noun', gender: null, forms: [lemma], notes: [], tables: null, formInfo: null, taughtIn: null, freq: { lemma, rank, pm } });
const ex = (id: string, type: Exercise['type'], extra: Partial<Exercise> = {}): Exercise => ({
  id, type, after: 'c1', mode: null, prompt: '', context: '', hint: '', sv: null, it: null, accept: [], common_errors: [],
  options: [], notes: [], correct: '', links: [], card: null, checked: type !== 'speak', et: null, weight: 1, skill: null, ...extra,
});
const lesson = (id: string, newWords: string[], exercises: Exercise[] = [], hiddenWords: string[] = []): Lesson => ({
  id, kind: 'core', number: Number(id.slice(1)), theme: id, status: 'draft', scene: '', chapters: [], exercises, grammar: [],
  specials: [], vocab: [], newWords, hiddenWords, dessert: null,
});
const content: Content = {
  schema: 1, version: 'test', persons: [], personsSv: [], tenses: {},
  lessons: [
    lesson('L001', ['w-il', 'w-la', 'w-casa'], [ex('e1', 'choice'), ex('e2', 'dictation'), ex('e3', 'translate'), ex('e4', 'speak'), ex('e5', 'gap'), ex('e6', 'choice', { skill: 'listening' })], ['w-rara']),
    lesson('L002', ['w-gatto']),
  ],
  words: {
    'w-il': word('w-il', 'il', 1, 40000), 'w-la': word('w-la', 'il', 1, 40000),   // "la" counts under "il": one word
    'w-casa': word('w-casa', 'casa', 150, 500), 'w-rara': word('w-rara', 'rara', 2500, 10), 'w-gatto': word('w-gatto', 'gatto', 900, 30),
  },
  glossary: {}, forms: [],
};
let n = 0;
const log = (ts: number, e: NewEvent): AppEvent => ({ ...e, id: `e${++n}`, ts } as AppEvent);
const exEv = (exerciseId: string, grade: 'ok' | 'almost' | 'wrong', extra: object = {}) =>
  log(T0, { type: 'exercise', lessonId: 'L001', exerciseId, attempt: 1, grade, ...extra } as NewEvent);

test('weighted score: each task counts its weight; nothing checked is 100 %', () => {
  expect(weightedScore([])).toBe(1);
  expect(weightedScore([{ grade: 'ok', weight: 1 }, { grade: 'wrong', weight: 2 }])).toBeCloseTo(1 / 3);
  expect(weightedScore([{ grade: 'ok', weight: 3 }, { grade: 'almost', weight: 1 }])).toBe(0.75);
});

test('the lesson-finish score passes the lesson; old events without a score use right / checked', () => {
  const fin = (score: number | undefined, right: number) =>
    log(T0, { type: 'lesson-finish', lessonId: 'L001', practice: false, firstTryRight: right, firstTryChecked: 10, minutes: 5, ...(score === undefined ? {} : { score }) });
  expect(replay([fin(CONFIG.passMark, 0)], content).lessons.get('L001')!.passed).toBe(true);    // weighted score wins
  expect(replay([fin(CONFIG.passMark - 0.01, 10)], content).lessons.get('L001')!.passed).toBe(false);
  expect(replay([fin(undefined, 10)], content).lessons.get('L001')!.passed).toBe(true);
});

test('right first tries count per skill; almost is half, retries, practice and grammar tasks are not counted', () => {
  const s = replay([
    exEv('e1', 'ok'), exEv('e2', 'almost'), exEv('e3', 'ok'), exEv('e4', 'ok', { result: 'said' }), exEv('e5', 'ok'),
    exEv('e6', 'ok'),                                              // a choice task marked skill: listening
    exEv('e1', 'ok', { attempt: 2 }), exEv('e1', 'ok', { practice: true }), exEv('e3', 'wrong'),
  ], content);
  expect(s.answers).toEqual({ reading: 1, listening: 1.5, writing: 1, speaking: 1 });
});

test('writing also counts right auto-checked answers outside lessons; Uttal adds speaking', () => {
  const a = (where: 'dojo' | 'lesson', source: 'auto' | 'self', rating: 1 | 3) =>
    log(T0, { type: 'answer', wordId: 'w-casa', card: 'produce', rating, source, where });
  const s = replay([a('dojo', 'auto', 3), a('dojo', 'self', 3), a('dojo', 'auto', 1), a('lesson', 'auto', 3),
    log(T0, { type: 'uttal', lessonId: 'U01', score: 80, words: [] })], content);
  expect(s.answers.writing).toBe(1);
  expect(s.answers.speaking).toBeCloseTo(CONFIG.a1.uttalPoints * 0.8);
});

test('"Jag sa det" is not part of the first-try score', () => {
  expect(firstTryScore([{ type: 'exercise', attempt: 1, grade: 'ok', result: 'said' }, { type: 'exercise', attempt: 1, grade: 'wrong' }]))
    .toEqual({ right: 0, checked: 1 });
});

test('words: met and known of the commonest words, each dictionary word once, and the share of running text', () => {
  const empty = snapshot(content, replay([], content));
  expect(empty.top).toEqual({ met: 0, known: 0 });
  expect(Object.values(empty.skills).every(v => v === 0)).toBe(true);
  const s = replay([
    log(T0, { type: 'lesson-finish', lessonId: 'L001', practice: false, firstTryRight: 1, firstTryChecked: 1, minutes: 5, score: 1 }),
    log(T0, { type: 'known', wordId: 'w-casa' }),
    log(T0, { type: 'answer', wordId: 'w-gatto', card: 'recognise', rating: 3, source: 'self', where: 'dojo' }),
  ], content);
  expect([...shownWords(content, s)].sort()).toEqual(['w-casa', 'w-gatto', 'w-il', 'w-la', 'w-rara']);
  const snap = snapshot(content, s);
  expect(snap.top).toEqual({ met: 3, known: 1 });                  // il (once), casa, gatto; rara is rank 2500
  expect(snap.share.met).toBeCloseTo((40000 + 500 + 10 + 30) / 1e4);   // rara counts in the share
  expect(snap.share.known).toBeCloseTo(500 / 1e4);
  expect(snap.skills.vocabulary).toBeGreaterThan(100 / CONFIG.a1.words - 1e-9);   // "Kan redan" is a whole word
  for (const v of Object.values(snap.skills)) expect(v).toBeLessThanOrEqual(100);
});
