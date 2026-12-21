// Replays the event log into the learner's state: two FSRS cards per word, known tags, notes and lesson
// progress, plus how well each grammar point is known (engine/grammar.ts). Pure: same log in → same state out.
// Nothing here reads the clock; `now` is passed in.
import type { Content, CardKind, ExerciseType, Skill } from '../content/types';
import type { AppEvent, AnswerEvent, Rating } from './events';
import { CONFIG } from './config';
import { newCard, review, type Card } from './fsrs';
import { nextDayStart } from './day';
import { addEvidence, blamedPoints, emptyGrammar, growthShare, postpone, type GrammarState } from './grammar';

export { nextDayStart };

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
  /** last time it was asked in the writing dojo, and whether that answer was wrong */
  written: { ts: number; missed: boolean } | null;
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

/** An Uttalsdojo lesson: done at least once, passed (a score at or above CONFIG.uttal.pass, ever), best and last score. */
export interface UttalState { lessonId: string; passed: boolean; best: number; last: number }

/** The skill an exercise type counts for when the lesson file doesn't say (the content build does the same). */
export const SKILL_OF: Partial<Record<ExerciseType, Skill>> = { choice: 'reading', dictation: 'listening', translate: 'writing', speak: 'speaking', gap: 'grammar', 'verb-grid': 'grammar' };

/** Right first-try answers per skill, for the lesson-end screen's web (almost = half; practice replays don't count).
 *  Writing also counts right answers in the dojos and a lesson's writing review; speaking also the Uttalsdojo. */
export interface SkillAnswers { reading: number; listening: number; writing: number; speaking: number }

export interface LearnerState {
  words: Map<string, WordState>;
  lessons: Map<string, LessonState>;
  /** grammar points with at least one answer */
  grammar: Map<string, GrammarState>;
  /** ids of events that were undone */
  undone: Set<string>;
  /** Uttalsdojo lessons done at least once */
  uttal: Map<string, UttalState>;
  answers: SkillAnswers;
}

const emptyWord = (wordId: string): WordState => ({
  wordId, recognise: null, produce: null, knownTag: false, produceCheckedOk: false, note: null, metAt: null, addedAt: null, written: null,
});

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
  const grammar = new Map<string, GrammarState>();
  const uttal = new Map<string, UttalState>();
  const answers: SkillAnswers = { reading: 0, listening: 0, writing: 0, speaking: 0 };
  const point = (id: string) => { let g = grammar.get(id); if (!g) { g = emptyGrammar(id, growthShare(content?.grammar?.[id]?.growth)); grammar.set(id, g); } return g; };
  const exercises = new Map((content?.lessons ?? []).flatMap(l => l.exercises).map(x => [x.id, x]));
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
        const rating: Rating = overridden.has(e.id) ? (e.hint ? 2 : 3) : e.rating;   // with a clue: Svårt at best
        const key: CardKind = e.card;
        w[key] = review(w[key] ?? newCard(e.ts), e.ts, rating);
        if (key === 'produce' && e.source === 'auto' && rating >= 3) w.produceCheckedOk = true;
        if (key === 'produce' && e.where === 'dojo') w.written = { ts: e.ts, missed: rating === 1 };
        // writing outside the lesson's exercises (those count through their exercise event)
        if (key === 'produce' && e.where !== 'lesson' && e.source === 'auto' && rating >= 3) answers.writing += 1;
        break;
      }
      case 'dont-know': {
        if (e.practice || !exists(e.wordId)) break;
        const w = word(e.wordId);
        w.metAt ??= e.ts;
        // Neutral: the memory estimate is unchanged, but the word is due again at the start of the next
        // learning day (decided 2026-12-05: "always due again within the next 1–3 days").
        const soon = nextDayStart(e.ts) + (CONFIG.dontKnowDueDays - 1) * 864e5;
        if (e.card === 'produce' && e.where === 'dojo') w.written = { ts: e.ts, missed: false };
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
        const score = e.score ?? (e.firstTryChecked > 0 ? e.firstTryRight / e.firstTryChecked : 1);
        l.bestScore = Math.max(l.bestScore ?? 0, score);
        if (score >= CONFIG.passMark) l.passed = true;
        break;
      }
      case 'grammar': {
        if (e.practice || (content && !content.grammar?.[e.pointId])) break;
        const g = point(e.pointId);
        g.seen.set(e.drillId, e.ts);
        const credit = e.hint ? CONFIG.grammar.hinted : 1;
        if (overridden.has(e.id)) addEvidence(g, e.ts, credit);
        else if (e.grade === 'dont-know') postpone(g, e.ts);
        else addEvidence(g, e.ts, e.grade === 'wrong' ? 0 : credit);
        break;
      }
      case 'exercise': {
        // A lesson exercise is evidence about the grammar it tests. Only the first try: the second one comes
        // seconds after the answer was shown.
        const ex = exercises.get(e.exerciseId);
        if (e.practice || e.attempt > 1 || !ex) break;
        const skill = ex.skill ?? SKILL_OF[ex.type];
        if (skill && skill !== 'grammar') answers[skill] += overridden.has(e.id) || e.grade === 'ok' ? 1 : e.grade === 'almost' ? 0.5 : 0;
        if (!ex.grammar?.length) break;
        if (e.grade === 'dont-know') ex.grammar.forEach(id => postpone(point(id), e.ts));
        else if (e.grade !== 'wrong' || overridden.has(e.id)) ex.grammar.forEach(id => addEvidence(point(id), e.ts, e.hint ? CONFIG.grammar.hinted : 1));
        else blamedPoints(ex, e.given, content).forEach(id => addEvidence(point(id), e.ts, 0));
        break;
      }
      case 'uttal': {
        const u = uttal.get(e.lessonId) ?? { lessonId: e.lessonId, passed: false, best: 0, last: 0 };
        u.last = e.score; u.best = Math.max(u.best, e.score);
        if (e.score >= CONFIG.uttal.pass) u.passed = true;
        uttal.set(e.lessonId, u);
        break;
      }
      default: break;
    }
  }
  for (const u of uttal.values()) answers.speaking += CONFIG.a1.uttalPoints * u.best / 100;
  return { words, lessons, grammar, undone, uttal, answers };
}

/** Answer events that can still be undone or overridden (not already undone). */
export function isActiveAnswer(e: AppEvent, state: LearnerState): e is AnswerEvent {
  return e.type === 'answer' && !state.undone.has(e.id);
}
