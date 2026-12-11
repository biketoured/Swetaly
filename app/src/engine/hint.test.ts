// The clue ("Ledtråd", C6) and how a right answer with a clue is graded; the random old words (C3). Edvard, 2026-12-11.
import type { Content, Exercise, Lesson, Word } from '../content/types';
import type { AppEvent, NewEvent } from './events';
import { checkTyped, withHint } from './answer';
import { exerciseEvents } from './grade';
import { spokenHint, typedHints, verbHints } from './hint';
import { lessonReviews } from './queues';
import { replay } from './state';

test('a sentence: first letters, then the first word; articles are never shown', () => {
  expect(typedHints('Vorrei un panino')).toEqual(['V_____ __ p_____', 'Vorrei __ p_____']);
  expect(typedHints('il latte')).toEqual(['__ l____', '__ latte']);
  expect(typedHints("l'acqua")).toEqual(['__ a____', '__ acqua']);
  expect(typedHints("Un po' di latte, per favore.")).toEqual(["__ p_' d_ l____, p__ f_____.", "__ po' d_ l____, p__ f_____."]);
  expect(typedHints('Abito nella città')).toEqual(['A____ n__ c____', 'Abito n__ c____']);
  expect(typedHints('E tu?')).toEqual(['_ t_?', 'E t_?']);
});

test('one word alone is never given away', () => {
  expect(typedHints('grazie')).toEqual(['g_____', 'gra___']);
  expect(typedHints('basta!')).toEqual(['b____!', 'ba___!']);
  expect(typedHints('sì')).toEqual(['s_']);
  expect(typedHints('è')).toEqual(['_']);
  expect(typedHints('il')).toEqual(['__']);
});

test('a verb form: the ending when it is regular, else the first letter', () => {
  expect(verbHints('guarda', 'guardare', 'presente', 2)).toEqual(['_____a']);
  expect(verbHints('Abito', 'abitare', 'presente', 0)).toEqual(['____o']);
  expect(verbHints('studi', 'studiare', 'presente', 1)).toEqual(['____i']);
  expect(verbHints('ho', 'avere', 'presente', 0)).toEqual(['h_']);
  expect(verbHints('sono', 'essere', 'presente', 0)).toEqual(['s___']);
  expect(verbHints('è', 'essere', 'presente', 2)).toEqual(['_']);
  expect(verbHints('parlavo', 'parlare', 'imperfetto', 0)).toEqual(['p______']);
});

test('a screen reader hears no underscores', () => {
  expect(spokenHint('V_____ __ p_____')).toBe('V… … p…');
});

test('right with a clue is "almost"; wrong stays wrong; without a clue nothing changes', () => {
  const r = (text: string) => checkTyped(text, { it: 'il latte' });
  expect(withHint(r('il latte'), 1)).toMatchObject({ result: 'hint', grade: 'almost' });
  expect(withHint(r('la latte'), 2).grade).toBe('wrong');
  expect(withHint(r('il late'), 1)).toMatchObject({ result: 'double', grade: 'almost' });
  expect(withHint(r('il latte'), 0)).toMatchObject({ result: 'exact', grade: 'ok' });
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
