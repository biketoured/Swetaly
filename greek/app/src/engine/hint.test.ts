// The clue ("Ledtråd", C6) and how a right answer with a clue is graded; the random old words (C3). Edvard, 2026-12-11.
import type { Content, Exercise, Lesson, Word } from '../content/types';
import type { AppEvent, NewEvent } from './events';
import { checkTyped, withHint } from './answer';
import { exerciseEvents } from './grade';
import { spokenHint, typedHints, verbHints } from './hint';
import { lessonReviews } from './queues';
import { replay } from './state';

test('a sentence: first letters, then the first word; articles are never shown', () => {
  expect(typedHints('Θέλω έναν καφέ')).toEqual(['Θ___ __ κ___', 'Θέλω __ κ___']);
  expect(typedHints('το πλοίο')).toEqual(['__ π____', '__ πλοίο']);
  expect(typedHints("Απ' το σπίτι, ευχαριστώ.")).toEqual(["Α_' __ σ____, ε________.", "Απ' __ σ____, ε________."]);
  expect(typedHints('Μένω στην πόλη')).toEqual(['Μ___ σ__ π___', 'Μένω σ__ π___']);      // στο, στον, στην: the length would tell
  expect(typedHints('Ή εσύ;')).toEqual(['_ ε__;', 'Ή ε__;']);
});

test('one word alone is never given away', () => {
  expect(typedHints('σπίτι')).toEqual(['σ____', 'σπ___']);
  expect(typedHints('καλημέρα!')).toEqual(['κ_______!', 'καλη____!']);
  expect(typedHints('ναι')).toEqual(['ν__']);
  expect(typedHints('ή')).toEqual(['_']);
  expect(typedHints('το')).toEqual(['__']);
});

test('a verb form: the ending when it is regular, else the first letter', () => {
  expect(verbHints('θέλεις', 'θέλω', 'present', 1)).toEqual(['___εις']);
  expect(verbHints('Μένω', 'μένω', 'present', 0)).toEqual(['___ω']);
  expect(verbHints('μιλάμε', 'μιλάω', 'present', 3)).toEqual(['___άμε']);
  expect(verbHints('μπορούν', 'μπορώ', 'present', 5)).toEqual(['____ούν']);
  expect(verbHints('ερχόμαστε', 'έρχομαι', 'present', 3)).toEqual(['___όμαστε']);
  expect(verbHints('είμαι', 'είμαι', 'present', 0)).toEqual(['ε____']);
  expect(verbHints('είναι', 'είμαι', 'present', undefined)).toEqual(['ε____']);   // he is or they are: the drill names no person
  expect(verbHints('λένε', 'λέω', 'present', 5)).toEqual(['λ___']);
  expect(verbHints('μίλησα', 'μιλάω', 'aorist', 0)).toEqual(['μ_____']);
});

test('a screen reader hears no underscores', () => {
  expect(spokenHint('Θ___ __ κ___')).toBe('Θ… … κ…');
});

test('right with a clue is "almost"; wrong stays wrong; without a clue nothing changes', () => {
  const r = (text: string) => checkTyped(text, { it: 'το πλοίο' });
  expect(withHint(r('το πλοίο'), 1)).toMatchObject({ result: 'hint', grade: 'almost' });
  expect(withHint(r('το πλοιο'), 1)).toMatchObject({ result: 'hint', grade: 'almost' });
  expect(withHint(r('η πλοίο'), 2).grade).toBe('wrong');
  expect(withHint(r('το πλίο'), 1).grade).toBe('almost');
  expect(withHint(r('το πλύο'), 1).result).not.toBe('exact');
  expect(withHint(r('το πλοίο'), 0)).toMatchObject({ result: 'exact', grade: 'ok' });
});

const T0 = new Date(2026, 11, 10, 18, 0, 0).getTime(), DAY = 864e5;
const word = (id: string): Word => ({ id, it: id, sv: id, pos: 'noun', gender: null, forms: [id], notes: [], tables: null, formInfo: null, taughtIn: 'L001' });
const ids = Array.from({ length: 12 }, (_, i) => `w${i}`);
const lesson: Lesson = { id: 'L001', kind: 'core', number: 1, theme: '', status: 'draft', scene: '', chapters: [], exercises: [], grammar: [], specials: [], vocab: [], newWords: [], hiddenWords: [], dessert: null };
const point = { id: 'g', title: '', taughtIn: 'L001' };
const content = {
  schema: 1, version: 't', persons: [], personsSv: [], tenses: {}, lessons: [lesson],
  words: Object.fromEntries(ids.map(id => [id, word(id)])), glossary: {}, forms: [], grammar: { g: point }, drills: [], noteGrammar: {},
} as unknown as Content;
let n = 0;
const log = (ts: number, e: NewEvent): AppEvent => ({ ...e, id: `e${String(++n).padStart(5, '0')}`, ts } as AppEvent);
const ex = { id: 'x', type: 'translate', checked: true, card: 'produce', links: ['w0', 'w1'], options: [], common_errors: [], notes: [] } as unknown as Exercise;
const ratings = (given: string, grade: 'ok' | 'almost' | 'wrong', hint: number, result: string) =>
  exerciseEvents('L001', ex, { grade, attempt: 1, given, hint, result }, content, false).flatMap(e => e.type === 'answer' ? [e.rating] : []);

test('a typed sentence with a clue: no word gets more than Svårt', () => {
  expect(ratings('w0 w1', 'almost', 1, 'hint')).toEqual([2, 2]);
  expect(ratings('something accepted', 'almost', 1, 'hint')).toEqual([2, 2]);   // an accepted variant without the words is still right
  expect(ratings('w0 nope', 'wrong', 1, 'wrong')).toEqual([2, 1]);
  expect(ratings('w0 nope', 'wrong', 0, 'wrong')).toEqual([3, 1]);              // without a clue: as before
});

test('"Jag hade rätt" after a clue gives Svårt, not Bra', () => {
  const card = (hint?: number) => {
    const a = log(T0, { type: 'answer', wordId: 'w0', card: 'produce', rating: 1, source: 'auto', where: 'dojo', hint });
    return replay([a, log(T0 + 1000, { type: 'override', target: a.id })], content).words.get('w0')!;
  };
  expect(card().produceCheckedOk).toBe(true);
  expect(card(1).produceCheckedOk).toBe(false);
  expect(card(1).produce!.stability).toBeLessThan(card().produce!.stability);
});

test('grammar: a right answer with a clue is half a right answer, and never a miss', () => {
  const g = (hints: (number | undefined)[]) => replay(hints.map((hint, i) =>
    log(T0 + i * 1000, { type: 'grammar', pointId: 'g', drillId: `d${i}`, grade: hint ? 'almost' : 'ok', where: 'dojo', hint })), content).grammar.get('g')!;
  expect(g([1, undefined])).toMatchObject({ total: 2, right: 1.5, soon: null });
  expect(g([1, 1, 1, 1]).card!.stability).toBeLessThan(g([undefined, undefined, undefined, undefined]).card!.stability);
});

test('a lesson repeats old words picked at random among the due ones', () => {
  const s = replay(ids.map(id => log(T0, { type: 'answer', wordId: id, card: 'recognise', rating: 3, source: 'self', where: 'dojo' })), content);
  const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const picks = [1, 2, 3, 4, 5, 6, 7, 8].map(k => lessonReviews(lesson, content, s, T0 + 30 * DAY, seeded(k * 7919)).map(x => x.wordId));
  for (const p of picks) { expect(p.length).toBe(5); expect(new Set(p).size).toBe(5); }
  expect(new Set(picks.flat()).size).toBeGreaterThan(8);      // not the same five each time
});
