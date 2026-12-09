// Turns one answered exercise into events: one ExerciseEvent (for the pass mark) and one answer per linked
// word (for FSRS). Rules in docs/app-build-plan.md ("Interpretations Claude made").
import type { Content, Exercise } from '../content/types';
import type { NewEvent, Rating } from './events';
import { containsForm } from './answer';

export type ExerciseGrade = 'ok' | 'almost' | 'wrong' | 'dont-know';

export interface ExerciseOutcome {
  grade: ExerciseGrade;
  attempt: number;
  result?: string;
  given?: string;
}

const RATING: Record<'ok' | 'almost' | 'wrong', Rating> = { ok: 3, almost: 2, wrong: 1 };

export function exerciseEvents(
  lessonId: string, ex: Exercise, out: ExerciseOutcome, content: Content, practice: boolean,
): NewEvent[] {
  const evs: NewEvent[] = [];
  if (ex.checked) {
    evs.push({ type: 'exercise', lessonId, exerciseId: ex.id, attempt: out.attempt, grade: out.grade, result: out.result, given: out.given, practice });
  }
  if (!ex.card) return evs;
  const card = ex.card;
  for (const wordId of ex.links) {
    if (out.grade === 'dont-know') {
      evs.push({ type: 'dont-know', wordId, card, where: 'lesson', lessonId, exerciseId: ex.id, practice });
      continue;
    }
    let rating = RATING[out.grade];
    // A typed sentence: each word is graded on its own. A word the learner wrote right counts as Bra even
    // when the sentence as a whole was wrong; a missing word is Igen.
    const typed = ex.type === 'translate' || ex.type === 'dictation';
    if (typed && out.grade !== 'ok') {
      const w = content.words[wordId];
      const found = !!w && containsForm(out.given ?? '', w.forms);
      rating = found ? (out.grade === 'almost' ? 2 : 3) : 1;
    }
    evs.push({ type: 'answer', wordId, card, rating, source: 'auto', where: 'lesson', lessonId, exerciseId: ex.id, practice, result: out.result, given: out.given });
  }
  return evs;
}

/** The first-try score of a lesson attempt from its exercise events. */
export function firstTryScore(evs: { type: string; attempt?: number; grade?: string }[]): { right: number; checked: number } {
  const first = evs.filter(e => e.type === 'exercise' && e.attempt === 1);
  return { right: first.filter(e => e.grade === 'ok').length, checked: first.length };
}
