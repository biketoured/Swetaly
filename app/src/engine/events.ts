// The event log: the master record (architecture §6). Events are only ever appended; corrections are new
// events (undo, override, unknown). Everything else (cards, levels, unlocked lessons) is derived by replay.
import type { CardKind } from '../content/types';

/** 1 = Igen, 2 = Svårt, 3 = Bra, 4 = Lätt (the FSRS grades). */
export type Rating = 1 | 2 | 3 | 4;

interface Base { id: string; ts: number }

/** A graded answer for one word and one memory. One exercise can log several (one per linked word). */
export interface AnswerEvent extends Base {
  type: 'answer';
  wordId: string;
  card: CardKind;
  rating: Rating;
  /** auto = checked by the app; self = the learner's own rating */
  source: 'auto' | 'self';
  where: 'lesson' | 'review' | 'dojo';
  lessonId?: string;
  exerciseId?: string;
  /** true for a replay of a passed lesson: logged, but never fed to FSRS (Edvard, 2026-12-10) */
  practice?: boolean;
  /** the checker's verdict, for later analysis */
  result?: string;
  given?: string;
  /** how many clues ("Ledtråd") were shown before the answer; absent = none */
  hint?: number;
}

/** "Vet inte": neutral for FSRS, but the word comes back soon. */
export interface DontKnowEvent extends Base {
  type: 'dont-know'; wordId: string; card: CardKind; where: 'lesson' | 'review' | 'dojo';
  lessonId?: string; exerciseId?: string; practice?: boolean;
}

/** "I already know this" in the dojo: the word leaves the dojo and counts as känt. */
export interface KnownEvent extends Base { type: 'known'; wordId: string }
/** Undo of "I already know this", from the word's detail screen. */
export interface UnknownEvent extends Base { type: 'unknown'; wordId: string }

/** "Lägg till fler ord" in the dojo (Edvard, 2026-12-10): a hidden word (known or side word) is added to the
 *  learner's words, as a new recognition card. The random pick is recorded here, so replay stays deterministic. */
export interface AddEvent extends Base { type: 'add'; wordId: string }

/** Undo of an earlier event (the last answer). The target is ignored in replay. */
export interface UndoEvent extends Base { type: 'undo'; target: string }
/** "Jag hade rätt": the target answer counts as Bra. */
export interface OverrideEvent extends Base { type: 'override'; target: string }

/** One checked exercise in a lesson, for the pass mark (also logged when it links to no word). */
export interface ExerciseEvent extends Base {
  type: 'exercise';
  lessonId: string; exerciseId: string; attempt: number;
  grade: 'ok' | 'almost' | 'wrong' | 'dont-know';
  result?: string; given?: string; hint?: number; practice?: boolean;
}

/** One answer to a grammar drill (the grammar dojo, or a grammar question in a lesson). */
export interface GrammarEvent extends Base {
  type: 'grammar';
  pointId: string; drillId: string;
  grade: 'ok' | 'almost' | 'wrong' | 'dont-know';
  where: 'dojo' | 'review';
  lessonId?: string; practice?: boolean;
  result?: string; given?: string; hint?: number;
}

export interface LessonStartEvent extends Base { type: 'lesson-start'; lessonId: string; practice: boolean }
export interface LessonFinishEvent extends Base {
  type: 'lesson-finish'; lessonId: string; practice: boolean;
  firstTryRight: number; firstTryChecked: number; minutes: number;
  /** the weighted first-try score, 0–1 (exercise weights, 2026-12-21; absent before = firstTryRight / firstTryChecked) */
  score?: number;
}

/** The learner's own version of a word's note (null = back to the author's note). */
export interface NoteEvent extends Base { type: 'note'; wordId: string; text: string | null }

/** A tap on a word in a story: free and neutral (no FSRS effect). */
export interface LookupEvent extends Base { type: 'lookup'; key: string; lessonId?: string }

/** One finished Uttalsdojo lesson (Edvard, 2026-12-17): its score 0–100 and each word's parts, for later checks
 *  of how strict the voice rating is. `voice` is null when the microphone wasn't used; `heard` is what the phone's
 *  speech recognition returned last (it stays on the phone, like everything in the log). */
export interface UttalEvent extends Base {
  type: 'uttal'; lessonId: string; score: number;
  words: { it: string; voice: number | null; self: 2 | 3 | 4; heard?: string }[];
}

/** A pizza taken out of the oven (Edvard, 2026-12-22: the pizza collection instead of streaks; engine/pizza.ts). Logged
 *  when the app shows it, on the first visit to the main page after the learning day the oven was lit. The random
 *  pick and hot/cold are recorded here, so replay never depends on the clock. */
export interface PizzaEvent extends Base {
  type: 'pizza'; pizzaId: string;
  /** collected on the learning day right after the oven was lit (steams on the shelf); false = it waited and went cold */
  hot: boolean;
  /** the learning day the oven was lit (engine/pizza.ts learningDay) */
  oven: number;
}

export type AppEvent =
  | AnswerEvent | DontKnowEvent | KnownEvent | UnknownEvent | AddEvent | UndoEvent | OverrideEvent
  | ExerciseEvent | GrammarEvent | LessonStartEvent | LessonFinishEvent | NoteEvent | LookupEvent | UttalEvent | PizzaEvent;

/** Distributes Omit over the union, so each event type keeps its own fields. */
export type NewEvent = AppEvent extends infer E ? E extends AppEvent ? Omit<E, 'id' | 'ts'> : never : never;

let counter = 0;
/** A unique, sortable id: time + counter + random (no server needed). */
export function newId(ts: number): string {
  counter = (counter + 1) % 1_000_000;
  // The counter is zero-padded so ids made in the same millisecond sort in creation order
  // ("0000a" < "00010"; unpadded "a" > "10" broke that, found in review 2026-12-10).
  return `${ts.toString(36)}-${counter.toString(36).padStart(4, '0')}-${Math.random().toString(36).slice(2, 8)}`;
}
