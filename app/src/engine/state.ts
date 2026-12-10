// Replays the event log into the learner's state: two FSRS cards per word, known tags, notes and lesson
// progress. Pure: same log in → same state out. Nothing here reads the clock; `now` is passed in.
import type { Content, CardKind } from '../content/types';
import type { AppEvent, AnswerEvent, Rating } from './events';
import { CONFIG } from './config';
import { newCard, review, type Card } from './fsrs';

export interface WordState {
  wordId: string;
  recognise: Card | null;
  produce: Card | null;
  /** tagged with "I already know this" (and not undone) */
  knownTag: boolean;
  /** at least one checked correct production answer (needed for bemästrat) */
  produceCheckedOk: boolean;
  /** the learner's own note (null = the author's note is shown) */
  note: string | null;
  /** first time the word got a graded answer or "Vet inte" (W3) */
  metAt: number | null;
  /** added from the hidden words with "Lägg till fler ord" (null = met in a lesson, or not met) */
  addedAt: number | null;
}

export interface LessonState {
  lessonId: string;
  started: boolean;
  finished: boolean;
  passed: boolean;
  /** best first-try score so far, 0–1 (null before the first finish) */
  bestScore: number | null;
  /** current (unfinished) attempt's first-try answers, for the pass mark */
}

export interface LearnerState {
  words: Map<string, WordState>;
  lessons: Map<string, LessonState>;
  /** ids of events that were undone */
  undone: Set<string>;
}

const emptyWord = (wordId: string): WordState => ({
  wordId, recognise: null, produce: null, knownTag: false, produceCheckedOk: false, note: null, metAt: null, addedAt: null,
});

/** Start of the next learning day (04:00 local) after `ts`. */
export function nextDayStart(ts: number): number {
  const d = new Date(ts);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), CONFIG.dayStartHour, 0, 0, 0);
  if (start.getTime() <= ts) start.setDate(start.getDate() + 1);
  return start.getTime();
}

export function replay(events: AppEvent[], content: Content | null = null): LearnerState {
  const sorted = [...events].sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1));
  const undone = new Set<string>();
  const overridden = new Set<string>();
  for (const e of sorted) {
    if (e.type === 'undo') undone.add(e.target);
    if (e.type === 'override') overridden.add(e.target);
  }
  const words = new Map<string, WordState>();
  const lessons = new Map<string, LessonState>();
  const word = (id: string) => { let w = words.get(id); if (!w) { w = emptyWord(id); words.set(id, w); } return w; };
  const lesson = (id: string) => {
    let l = lessons.get(id);
    if (!l) { l = { lessonId: id, started: false, finished: false, passed: false, bestScore: null }; lessons.set(id, l); }
    return l;
  };
  // An answer that points to a word no longer in the content is kept in the log but ignored here.
  const exists = (wordId: string) => !content || !!content.words[wordId];

  for (const e of sorted) {
    if (undone.has(e.id)) continue;
    switch (e.type) {
      case 'answer': {
        if (e.practice || !exists(e.wordId)) break;
        const w = word(e.wordId);
        w.metAt ??= e.ts;
        const rating: Rating = overridden.has(e.id) ? 3 : e.rating;
        const key: CardKind = e.card;
        w[key] = review(w[key] ?? newCard(e.ts), e.ts, rating);
        if (key === 'produce' && e.source === 'auto' && rating >= 3) w.produceCheckedOk = true;
        break;
      }
      case 'dont-know': {
        if (e.practice || !exists(e.wordId)) break;
        const w = word(e.wordId);
        w.metAt ??= e.ts;
        // Neutral: the memory estimate is unchanged, but the word is due again at the start of the next
        // learning day (decided 2026-12-05: "always due again within the next 1–3 days").
        const soon = nextDayStart(e.ts) + (CONFIG.dontKnowDueDays - 1) * 864e5;
        const c = w[e.card] ?? newCard(e.ts);
        w[e.card] = { ...c, due: new Date(soon) };
        break;
      }
      case 'known': if (exists(e.wordId)) { const w = word(e.wordId); w.knownTag = true; w.metAt ??= e.ts; } break;
      case 'add': {
        // A new recognition card, due now; ignored if the word already has one (met in a lesson meanwhile).
        if (!exists(e.wordId)) break;
        const w = word(e.wordId);
        if (w.recognise) break;
        w.recognise = newCard(e.ts);
        w.addedAt = e.ts;
        w.metAt ??= e.ts;
        break;
      }
      case 'unknown': if (exists(e.wordId)) word(e.wordId).knownTag = false; break;
      case 'note': if (exists(e.wordId)) word(e.wordId).note = e.text && e.text.trim() ? e.text : null; break;
      case 'lesson-start': if (!e.practice) lesson(e.lessonId).started = true; break;
      case 'lesson-finish': {
        const l = lesson(e.lessonId);
        l.started = true; l.finished = true;
        if (e.practice) break;
        const score = e.firstTryChecked > 0 ? e.firstTryRight / e.firstTryChecked : 1;
        l.bestScore = Math.max(l.bestScore ?? 0, score);
        if (score >= CONFIG.passMark) l.passed = true;
        break;
      }
      default: break;
    }
  }
  return { words, lessons, undone };
}

/** Answer events that can still be undone or overridden (not already undone). */
export function isActiveAnswer(e: AppEvent, state: LearnerState): e is AnswerEvent {
  return e.type === 'answer' && !state.undone.has(e.id);
}
