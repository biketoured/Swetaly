// What to practise next: the dojo queue, the old words reviewed inside a lesson, and which lessons are open.
// Pure functions of (content, state, now).
import type { Content, Drill, Lesson } from '../content/types';
import { CONFIG } from './config';
import { recall, State } from './fsrs';
import { isKnown } from './levels';
import { shuffle } from './shuffle';
import { nextDayStart, type LearnerState } from './state';
import { lessonDrills } from './grammar';

/** A recognition card counts as due in the dojo when it is due before the next learning day starts
 *  (a review card) or within the learn-ahead window (a learning card, minutes). */
function dueForDojo(due: number, state: number, now: number): boolean {
  if (state === State.Learning || state === State.Relearning) return due <= now + CONFIG.learnAheadMinutes * 60_000;
  return due < nextDayStart(now);
}

/**
 * The dojo: recognition cards of met words that are due. Words tagged "I already know this" are left out.
 * Order (as in Anki): learning cards already due (soonest first), then reviews (the least remembered first),
 * then learning cards that fall due within the learn-ahead window. So a word just answered "Igen" (due in
 * about a minute) comes back after the other due words, not straight away (bug found in review 2026-12-10).
 */
export function dojoQueue(content: Content, state: LearnerState, now: number): string[] {
  const items: { id: string; group: number; due: number; r: number }[] = [];
  for (const w of state.words.values()) {
    if (!content.words[w.wordId] || w.knownTag) continue;
    if (!w.recognise || w.recognise.reps === 0) {
      // a word just added with "Lägg till fler ord": before the other reviews (behind the three locked cards)
      if (w.addedAt !== null) items.push({ id: w.wordId, group: 1, due: w.addedAt, r: -1 });
      // met in a lesson that was left before its word round (a dictation answered wrong or "Vet inte"): from the next
      // learning day, or it would never come back (Edvard, 2026-12-11: A4)
      else if (w.metAt !== null && nextDayStart(w.metAt) < nextDayStart(now)) items.push({ id: w.wordId, group: 1, due: w.metAt, r: 0 });
      continue;
    }
    const due = w.recognise.due.getTime();
    if (!dueForDojo(due, w.recognise.state, now)) continue;
    const learning = w.recognise.state === State.Learning || w.recognise.state === State.Relearning;
    const group = learning ? (due <= now ? 0 : 2) : 1;
    items.push({ id: w.wordId, group, due, r: recall(w.recognise, now) });
  }
  items.sort((a, b) => a.group - b.group || (a.group === 1 ? a.r - b.r : a.due - b.due));
  return items.map(i => i.id);
}

/**
 * The three-card rule (Edvard, 2026-12-12): `ahead` = the cards that stood next in line when the current card was
 * shown (at most CONFIG.lockAhead). Those still due keep their places at the front; every other due card follows in
 * `due` order. So a card answered again goes to the fourth place at the earliest, behind any card more urgent than
 * it; if fewer cards are left, it comes after them, and if it is the only one, it is shown again at once.
 */
export function lockedQueue(due: string[], ahead: string[]): string[] {
  const dueSet = new Set(due);
  const keep = ahead.filter(id => dueSet.has(id));
  const kept = new Set(keep);
  return [...keep, ...due.filter(id => !kept.has(id))];
}

/** The cards to lock behind the one shown first. */
export const nextAhead = (queue: string[]): string[] => queue.slice(1, 1 + CONFIG.lockAhead);

/**
 * Hidden words that "Lägg till fler ord" can add (Edvard, 2026-12-10): the known words (cognates) and side words
 * of core lessons the learner has started, minus words already met or tagged. In course order, without repeats.
 * Extra (E) lessons leave the word list unchanged (Edvard, 2026-12-22).
 */
export function hiddenPool(content: Content, state: LearnerState): string[] {
  const out = new Set<string>();
  for (const L of content.lessons) {
    if (L.kind === 'filler' || !state.lessons.get(L.id)?.started) continue;
    for (const id of L.hiddenWords ?? []) {
      const w = state.words.get(id);
      if (content.words[id] && !(w && (w.metAt !== null || w.knownTag || w.recognise))) out.add(id);
    }
  }
  return [...out];
}

export interface MoreWords { pool: number; due: number; cards: number; allowed: boolean }

/**
 * Whether "Lägg till fler ord" may add a word now (Edvard, 2026-12-10): the words due within 3 days must be
 * fewer than 15% of the words with a card. A word added but not yet answered counts as due, so pressing the
 * button again and again can't pile up unanswered words. When nothing at all is due, adding is always allowed
 * (Claude, 2026-12-10: otherwise a learner with no cards yet could never start).
 */
export function moreWords(content: Content, state: LearnerState, now: number): MoreWords {
  const horizon = now + CONFIG.moreWords.windowDays * 864e5;
  let cards = 0, due = 0;
  for (const w of state.words.values()) {
    if (!content.words[w.wordId] || !w.recognise) continue;
    cards++;
    if (!w.knownTag && (w.recognise.reps === 0 || w.recognise.due.getTime() <= horizon)) due++;
  }
  const pool = hiddenPool(content, state).length;
  const allowed = pool > 0 && (due === 0 || due < CONFIG.moreWords.maxDueShare * cards);
  return { pool, due, cards, allowed };
}

/** How many recognition cards are due today in total (the dojo's backlog counter). */
export function dojoBacklog(content: Content, state: LearnerState, now: number): number {
  return dojoQueue(content, state, now).length;
}

/**
 * The writing dojo (Edvard, 2026-12-11): words to write in Italian, at most 15 different ones per learning day.
 * Due words first (the least remembered first), then words never written (the best recognised first). A word answered
 * right is done for the day; a wrong one comes back last, until it is right. Words tagged "Kan redan" stay out.
 */
export function writeQueue(content: Content, state: LearnerState, now: number): { queue: string[]; today: number } {
  const day = nextDayStart(now);
  const items: { id: string; group: number; key: number }[] = [], missed: { id: string; ts: number }[] = [];
  let today = 0;
  for (const w of state.words.values()) {
    const word = content.words[w.wordId];
    if (!word || word.prompt === null) continue;
    if (w.written && nextDayStart(w.written.ts) === day) {
      today++;
      if (w.written.missed && !w.knownTag) missed.push({ id: w.wordId, ts: w.written.ts });
      continue;
    }
    if (w.knownTag || !w.recognise || w.recognise.reps === 0 || w.recognise.stability < CONFIG.writeDojo.fromStability) continue;
    const c = w.produce;
    if (c && c.due.getTime() >= day) continue;
    items.push(c && c.reps > 0 ? { id: w.wordId, group: 0, key: recall(c, now) } : { id: w.wordId, group: 1, key: -w.recognise.stability });
  }
  items.sort((a, b) => a.group - b.group || a.key - b.key || (a.id < b.id ? -1 : 1));
  missed.sort((a, b) => a.ts - b.ts);
  const room = Math.max(0, CONFIG.writeDojo.perDay - today);
  return { queue: [...items.slice(0, room).map(i => i.id), ...missed.map(m => m.id)], today };
}

export interface ReviewItem { wordId: string; card: 'recognise' | 'produce' }

/**
 * Everything a lesson takes from the dojo (Edvard, 2026-12-11): "a few grammar and a few words from the dojo each
 * day, if there are any". A regular lesson: at most 2 grammar questions, and words up to 5 reviews in all. An E
 * lesson: up to 6 grammar questions on top of its words.
 */
export function lessonMix(lesson: Lesson, content: Content, state: LearnerState, now: number): { words: ReviewItem[]; drills: Drill[] } {
  const drills = lessonDrills(content, state, now, CONFIG.grammar.perLesson[lesson.kind]);
  const max = lesson.kind === 'core' ? CONFIG.lessonReviews.max - drills.length : CONFIG.lessonReviews.max;
  return { words: lessonReviews(lesson, content, state, now).slice(0, max), drills };
}

/**
 * The old words a lesson reviews (Edvard, 2026-12-09: 3–5 due old words), by stage (2026-12-10):
 * not yet känt → recognition card, self-rated; känt → checked production (typed sv → it).
 * Only words that are due; fewer than 3 if fewer are due. Picked at random among them (Edvard,
 * 2026-12-11: C3).
 */
export function lessonReviews(lesson: Lesson, content: Content, state: LearnerState, now: number, rand: () => number = Math.random): ReviewItem[] {
  const inLesson = new Set(lesson.newWords);
  const cands: ReviewItem[] = [];
  for (const w of state.words.values()) {
    if (inLesson.has(w.wordId) || !content.words[w.wordId] || w.metAt === null) continue;
    if (isKnown(w) && content.words[w.wordId].prompt !== null) {
      const c = w.produce;
      if (!c || c.reps === 0 || c.due.getTime() < nextDayStart(now)) cands.push({ wordId: w.wordId, card: 'produce' });
    } else if (w.recognise && w.recognise.reps > 0 && w.recognise.due.getTime() < nextDayStart(now)) {
      cands.push({ wordId: w.wordId, card: 'recognise' });
    }
  }
  return shuffle(cands, rand).slice(0, CONFIG.lessonReviews.max);
}

/**
 * Which lessons are open (Edvard, 2026-12-08/10). Lessons open in course order: the first is open, and a lesson
 * opens when the core lesson before it is passed. An E lesson (filler, repetition only) opens when the lesson
 * just before its number is passed; if that lesson isn't written yet, the nearest earlier core lesson counts.
 */
export function openLessons(content: Content, state: LearnerState): Set<string> {
  const open = new Set<string>();
  const passed = (id: string) => state.lessons.get(id)?.passed ?? false;
  const cores = content.lessons.filter(l => l.kind === 'core');
  cores.forEach((l, i) => { if (i === 0 || passed(cores[i - 1].id)) open.add(l.id); });
  for (const l of content.lessons.filter(x => x.kind === 'filler')) {
    const before = [...cores].reverse().find(c => c.number < l.number);
    if (!before || passed(before.id)) open.add(l.id);
  }
  return open;
}

/** The lesson Today offers: the first open core lesson not yet passed (null when all are passed). */
export function nextLesson(content: Content, state: LearnerState): Lesson | null {
  const open = openLessons(content, state);
  return content.lessons.find(l => l.kind === 'core' && open.has(l.id) && !state.lessons.get(l.id)?.passed) ?? null;
}

/** First-try score of a finished attempt: share of checked exercises right at the first try. */
export function passes(firstTryRight: number, firstTryChecked: number): boolean {
  return firstTryChecked === 0 || firstTryRight / firstTryChecked >= CONFIG.passMark;
}
