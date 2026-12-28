// Turns one answered exercise into events: one ExerciseEvent (for the pass mark) and one answer per linked
// word (for FSRS). Rules in docs/app-build-plan.md ("Grading rules").
import type { CardKind, Content, Exercise } from '../content/types';
import type { NewEvent, Rating } from './events';
import { containsForm } from './answer';

export type ExerciseGrade = 'ok' | 'almost' | 'wrong' | 'dont-know';

/** One typed blank of a verb grid. */
export interface BlankOutcome { person: number; given: string; grade: 'ok' | 'almost' | 'wrong'; result: string }

export interface ExerciseOutcome {
  grade: ExerciseGrade;
  attempt: number;
  result?: string;
  given?: string;
  /** clues ("Ledtråd") shown before the answer */
  hint?: number;
  /** verb grid only: each typed blank */
  blanks?: BlankOutcome[];
}

const RATING: Record<'ok' | 'almost' | 'wrong', Rating> = { ok: 3, almost: 2, wrong: 1 };

/** A verb grid's overall grade, for the pass mark: right only if every blank is right. */
export function gridGrade(blanks: BlankOutcome[]): 'ok' | 'almost' | 'wrong' {
  if (blanks.some(b => b.grade === 'wrong')) return 'wrong';
  if (blanks.some(b => b.grade === 'almost')) return 'almost';
  return 'ok';
}

export function exerciseEvents(
  lessonId: string, ex: Exercise, out: ExerciseOutcome, content: Content, practice: boolean,
  /** whether the learner already has a card for the word (that memory) */
  hasCard: (wordId: string, card: CardKind) => boolean = () => false,
): NewEvent[] {
  const evs: NewEvent[] = [];
  const hint = out.hint || undefined;
  if (ex.checked) {
    evs.push({ type: 'exercise', lessonId, exerciseId: ex.id, attempt: out.attempt, grade: out.grade, result: out.result, given: out.given, hint, practice });
  }
  if (!ex.card) return evs;
  const card = ex.card;
  for (const wordId of ex.links) {
    // Verb grid (Edvard, 2026-12-10): one FSRS answer per typed blank, each with its own grade.
    if (ex.type === 'verb-grid' && out.grade !== 'dont-know' && out.blanks?.length) {
      for (const b of out.blanks) {
        evs.push({ type: 'answer', wordId, card, rating: RATING[b.grade], source: 'auto', where: 'lesson', lessonId, exerciseId: ex.id, practice, result: b.result, given: b.given });
      }
      continue;
    }
    if (out.grade === 'dont-know') {
      evs.push({ type: 'dont-know', wordId, card, where: 'lesson', lessonId, exerciseId: ex.id, practice });
      continue;
    }
    let rating = RATING[out.grade];
    // A typed sentence: each word is graded on its own. A word the learner wrote right counts as Bra even
    // when the sentence as a whole was wrong; a missing word is Igen.
    const typed = ex.type === 'translate' || ex.type === 'dictation';
    if (typed && out.grade !== 'ok' && out.result !== 'hint') {
      const w = content.words[wordId];
      const found = !!w && containsForm(out.given ?? '', w.forms);
      // two wrong letters ("typos"): every word is there, one or two of them misspelled, so none is Igen
      rating = found ? (out.grade === 'almost' ? 2 : 3) : out.result === 'typos' ? 2 : 1;
    }
    if (hint && rating > 2) rating = 2;   // with a clue: Svårt at best (C6)
    // Picking among options (fair grading, C4 + E3, Edvard 2026-12-10/11): a right pick may be a guess, so it counts
    // only for a word without a card; and a wrong pick that holds the word (another form of it, or the same word in
    // another sentence) says nothing about the word: the mistake is the grammar's (engine/grammar.ts).
    if (ex.type === 'choice' || ex.type === 'gap') {
      if (out.grade === 'ok' && hasCard(wordId, card)) continue;
      if (out.grade === 'wrong' && containsForm(out.given ?? '', content.words[wordId]?.forms ?? [])) continue;
    }
    evs.push({ type: 'answer', wordId, card, rating, source: 'auto', where: 'lesson', lessonId, exerciseId: ex.id, practice, result: out.result, given: out.given, hint });
  }
  return evs;
}

/** The first-try score of a lesson attempt from its exercise events. */
export function firstTryScore(evs: { type: string; attempt?: number; grade?: string; result?: string }[]): { right: number; checked: number } {
  const first = evs.filter(e => e.type === 'exercise' && e.attempt === 1 && e.result !== 'said');   // "Jag sa det" isn't checked
  return { right: first.filter(e => e.grade === 'ok').length, checked: first.length };
}
