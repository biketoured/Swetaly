// The Uttalsdojo's scoring (Edvard, 2026-12-17; proposals/italian-sounds.md). Pure functions, no clock, no audio.
// The voice check compares the phone's transcripts with the word, with some leeway, because speech recognition
// returns words, not sounds: any of its alternatives counts, case, accents and punctuation are ignored, digits
// count as the number word ("5" = cinque) and a leading article may be left out.
import type { Content, UttalLesson } from '../content/types';
import type { LearnerState } from './state';
import { CONFIG } from './config';

const NUMBERS: Record<string, string> = {
  0: 'zero', 1: 'uno', 2: 'due', 3: 'tre', 4: 'quattro', 5: 'cinque', 6: 'sei', 7: 'sette', 8: 'otto', 9: 'nove',
  10: 'dieci', 11: 'undici', 12: 'dodici', 13: 'tredici', 14: 'quattordici', 15: 'quindici', 16: 'sedici',
  17: 'diciassette', 18: 'diciotto', 19: 'diciannove', 20: 'venti', 30: 'trenta', 40: 'quaranta', 50: 'cinquanta',
  60: 'sessanta', 70: 'settanta', 80: 'ottanta', 90: 'novanta', 100: 'cento',
};
const ARTICLES = new Set(['il', 'lo', 'la', 'l', 'i', 'gli', 'le', 'un', 'uno', 'una']);

/** Lower case, no accents or punctuation, digits as number words; the words in order. */
export function speechWords(text: string): string[] {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean)
    .map(w => NUMBERS[w] ?? w);
}

const contains = (hay: string[], needle: string[]) =>
  needle.length > 0 && hay.some((_, i) => needle.every((w, j) => hay[i + j] === w));

/** True when any of the recogniser's alternatives contains the word (or the word without its article). */
export function heardRight(alternatives: string[], target: string): boolean {
  const t = speechWords(target);
  const bare = t.length > 1 && ARTICLES.has(t[0]) ? t.slice(1) : t;
  return alternatives.some(a => { const h = speechWords(a); return contains(h, t) || contains(h, bare); });
}

/** The voice part: heard right at try 1 or 2, or not heard after the last try (null = the voice wasn't used). */
export function voiceScore(rightAtTry: 1 | 2 | null): number {
  const [first, second, missed] = CONFIG.uttal.voice;
  return rightAtTry === 1 ? first : rightAtTry === 2 ? second : missed;
}

export const TRIES = 2;

/** One word: the average of voice and self-rating, or the self-rating alone. */
export function wordScore(voice: number | null, self: 2 | 3 | 4): number {
  const s = CONFIG.uttal.self[self];
  return voice === null ? s : Math.round((voice + s) / 2);
}

/** The lesson: the average over its words, 0–100. */
export function lessonScore(words: { voice: number | null; self: 2 | 3 | 4 }[]): number {
  if (!words.length) return 0;
  return Math.round(words.reduce((sum, w) => sum + wordScore(w.voice, w.self), 0) / words.length);
}

export type UttalStatus = 'new' | 'again' | 'done';

export function uttalStatus(state: LearnerState, id: string): UttalStatus {
  const u = state.uttal.get(id);
  return !u ? 'new' : u.passed ? 'done' : 'again';
}

/** The lessons open now: the first, and each one whose lesson before has been done once (any score). */
export function openUttal(content: Content, state: LearnerState): UttalLesson[] {
  const all = content.uttal ?? [];
  return all.filter((_, i) => i === 0 || state.uttal.has(all[i - 1].id));
}

/** Open lessons that are new or below the pass mark (the Dojo page's "waiting"). */
export function uttalWaiting(content: Content, state: LearnerState): number {
  return openUttal(content, state).filter(l => uttalStatus(state, l.id) !== 'done').length;
}
