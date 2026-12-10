// Word levels for Ordlista (architecture §6, revised 2026-12-09/10).
// Levels use FSRS stability, which only changes when you answer, so a break never drains the list.
import { CONFIG } from './config';
import type { WordState } from './state';

/** 0 = ◯, 1 = ◔, 2 = ◑, 3 = ● */
export type Level = 0 | 1 | 2 | 3;

function band(stability: number): Level {
  const [a, b, c] = CONFIG.levelBands;
  return stability >= c ? 3 : stability >= b ? 2 : stability >= a ? 1 : 0;
}

/** Recognition level; ● = känt (stability ≥ 21 days, or tagged "I already know this"). */
export function recognitionLevel(w: WordState): Level {
  if (w.knownTag) return 3;
  return w.recognise && w.recognise.reps > 0 ? band(w.recognise.stability) : 0;
}

export const isKnown = (w: WordState): boolean => recognitionLevel(w) === 3;

/**
 * Production level, capped at the recognition level (Edvard, 2026-12-09).
 * ● = bemästrat: production stability ≥ 21 days AND at least one checked correct production answer
 * (self-ratings alone can't make a word bemästrat, panel W1).
 */
export function productionLevel(w: WordState): Level {
  if (!w.produce || w.produce.reps === 0) return 0;
  let lvl = band(w.produce.stability);
  if (lvl === 3 && !w.produceCheckedOk) lvl = 2;
  return Math.min(lvl, recognitionLevel(w)) as Level;
}

export const isMastered = (w: WordState): boolean => productionLevel(w) === 3;

export const LEVEL_ICON = ['◯', '◔', '◑', '●'] as const;

/** Times the word was forgotten after it had been learned (both memories together). */
export const lapses = (w: WordState): number => (w.recognise?.lapses ?? 0) + (w.produce?.lapses ?? 0);
export const isLeech = (w: WordState): boolean => lapses(w) >= CONFIG.leechLapses;
