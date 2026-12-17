// The Uttalsdojo's scoring (Edvard, 2026-12-17): leeway in the voice check, the 0–100 score, pass at 80, unlocking.
import type { Content, UttalLesson } from '../content/types';
import { newId, type AppEvent } from './events';
import { replay } from './state';
import { heardRight, lessonScore, openUttal, speechWords, uttalStatus, uttalWaiting, voiceScore, wordScore } from './uttal';

test('speech words: case, accents and punctuation are ignored; digits become number words', () => {
  expect(speechWords('Città!')).toEqual(['citta']);
  expect(speechWords("C'è il 5")).toEqual(['c', 'e', 'il', 'cinque']);
  expect(speechWords('100')).toEqual(['cento']);
});

test('leeway: any alternative counts, the word may sit inside a longer transcript, the article may be left out', () => {
  expect(heardRight(['chiao', 'Ciao'], 'ciao')).toBe(true);       // the second alternative
  expect(heardRight(['ciao ciao'], 'ciao')).toBe(true);
  expect(heardRight(['5'], 'cinque')).toBe(true);
  expect(heardRight(['città'], 'la città')).toBe(true);
  expect(heardRight(['citta'], 'città')).toBe(true);
  expect(heardRight(['mi piace molto'], 'mi piace')).toBe(true);
  // but a different word is a miss, and so is a part of a word
  expect(heardRight(['chiave', 'cane'], 'cena')).toBe(false);
  expect(heardRight(['cenare'], 'cena')).toBe(false);
  expect(heardRight([], 'ciao')).toBe(false);
});

test('scores: voice 100 / 70 / 30, self Lätt 100 / Bra 80 / Svårt 40, a word is the average, a lesson the mean', () => {
  expect([voiceScore(1), voiceScore(2), voiceScore(null)]).toEqual([100, 70, 30]);
  expect(wordScore(100, 3)).toBe(90);
  expect(wordScore(70, 3)).toBe(75);
  expect(wordScore(30, 2)).toBe(35);
  expect(wordScore(null, 3)).toBe(80);   // the voice wasn't used: self alone
  expect(lessonScore([{ voice: 100, self: 4 }, { voice: 70, self: 3 }])).toBe(88);   // (100 + 75) / 2 = 87.5
  expect(lessonScore([])).toBe(0);
});

const U = (id: string): UttalLesson => ({ id, title: id, sound: 'x', spelling: '', theory: '', mouth: '', others: [], words: [{ it: 'ciao', sv: 'hej' }] });
const content = { uttal: [U('U01'), U('U02'), U('U03')], lessons: [], words: {} } as unknown as Content;
const T0 = new Date(2026, 11, 17, 18, 0, 0).getTime();
const done = (lessonId: string, score: number, ts: number): AppEvent =>
  ({ id: newId(ts), ts, type: 'uttal', lessonId, score, words: [{ it: 'ciao', voice: null, self: 3 }] });

test('a lesson passes at 80 for good (a later low score keeps it done); the next opens after any first run', () => {
  let state = replay([], content);
  expect(openUttal(content, state).map(l => l.id)).toEqual(['U01']);
  expect(uttalStatus(state, 'U01')).toBe('new');
  expect(uttalWaiting(content, state)).toBe(1);

  state = replay([done('U01', 65, T0)], content);
  expect(uttalStatus(state, 'U01')).toBe('again');
  expect(openUttal(content, state).map(l => l.id)).toEqual(['U01', 'U02']);
  expect(uttalWaiting(content, state)).toBe(2);

  state = replay([done('U01', 65, T0), done('U01', 80, T0 + 1000), done('U01', 50, T0 + 2000)], content);
  expect(uttalStatus(state, 'U01')).toBe('done');
  expect(state.uttal.get('U01')).toMatchObject({ best: 80, last: 50, passed: true });
  expect(uttalWaiting(content, state)).toBe(1);   // U02
});
