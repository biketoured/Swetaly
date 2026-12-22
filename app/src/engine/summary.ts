// The numbers on the lesson-end screen, the back of the book cover (Edvard, 2026-12-20/21):
// - skills: progress toward A1, 0–100 % each, so the web grows outwards (CONFIG.a1). Vocabulary and Grammar grow with
//   memory (each word or point adds up to 1 as its stability nears CONFIG.a1.full days); Reading, Listening,
//   Writing and Speaking with right answers (LearnerState.answers).
// - words: of the CONFIG.topWords commonest Italian dictionary words, how many the learner has met and knows (the
//   pizzas), and the share of running text those words make up ("Du har mött 48 % av orden i en vanlig text").
//   Met = shown: answered or "Vet inte" once, added in the dojo, or a new, known or side word of a finished lesson.
//   Known = Känd (● recognition, Ordlista).
// Pure: the same content and state give the same numbers. "Before" is the same function on the log up to the lesson.
import type { Content } from '../content/types';
import type { LearnerState } from './state';
import { CONFIG } from './config';
import { isKnown } from './levels';

export const SKILL_KEYS = ['vocabulary', 'grammar', 'reading', 'listening', 'writing', 'speaking'] as const;
export type SkillKey = typeof SKILL_KEYS[number];

export interface Snapshot {
  /** progress toward A1 per skill, 0–100 */
  skills: Record<SkillKey, number>;
  /** of the commonest words (CONFIG.topWords): met and known */
  top: { met: number; known: number };
  /** share of running text, 0–100 */
  share: { met: number; known: number };
}

const pct = (x: number, of: number) => Math.min(100, of > 0 ? 100 * x / of : 0);
const grown = (stability: number | undefined) => Math.min(1, (stability ?? 0) / CONFIG.a1.full);

/** The words the learner has been shown (see the header). */
export function shownWords(content: Content, state: LearnerState): Set<string> {
  const shown = new Set<string>();
  for (const w of state.words.values()) if (w.metAt !== null || w.addedAt !== null) shown.add(w.wordId);
  for (const L of content.lessons) {
    if (L.kind === 'filler' || !state.lessons.get(L.id)?.finished) continue;   // E lessons leave the word list unchanged
    for (const id of [...L.newWords, ...L.hiddenWords]) if (content.words[id]) shown.add(id);
  }
  return shown;
}

export function snapshot(content: Content, state: LearnerState): Snapshot {
  let vocab = 0;
  for (const w of state.words.values()) vocab += w.knownTag ? 1 : w.recognise && w.recognise.reps > 0 ? grown(w.recognise.stability) : 0;
  let grammar = 0;
  for (const g of state.grammar.values()) grammar += grown(g.card?.stability);
  const a = state.answers;
  const skills: Record<SkillKey, number> = {
    vocabulary: pct(vocab, CONFIG.a1.words),
    grammar: pct(grammar, CONFIG.a1.grammarPoints),
    reading: pct(a.reading, CONFIG.a1.reading),
    listening: pct(a.listening, CONFIG.a1.listening),
    writing: pct(a.writing, CONFIG.a1.writing),
    speaking: pct(a.speaking, CONFIG.a1.speaking),
  };
  // words → their dictionary words, counted once each ("il, la, l'" and "lo" are both il)
  const shown = shownWords(content, state);
  const metLemmas = new Map<string, { rank: number | null; pm: number }>();
  const knownLemmas = new Map<string, { rank: number | null; pm: number }>();
  for (const id of shown) {
    const f = content.words[id]?.freq; if (!f) continue;
    metLemmas.set(f.lemma, f);
    const w = state.words.get(id);
    if (w && isKnown(w)) knownLemmas.set(f.lemma, f);
  }
  const inTop = (m: Map<string, { rank: number | null }>) => [...m.values()].filter(f => f.rank !== null && f.rank <= CONFIG.topWords).length;
  const share = (m: Map<string, { pm: number }>) => Math.min(100, [...m.values()].reduce((s, f) => s + f.pm, 0) / 1e4);
  return {
    skills,
    top: { met: inTop(metLemmas), known: inTop(knownLemmas) },
    share: { met: share(metLemmas), known: share(knownLemmas) },
  };
}

/** The weighted first-try score of a lesson, 0–1 (1 when nothing was checked): each task counts its weight. */
export function weightedScore(first: { grade: string; weight: number }[]): number {
  const total = first.reduce((s, x) => s + x.weight, 0);
  return total > 0 ? first.reduce((s, x) => s + (x.grade === 'ok' ? x.weight : 0), 0) / total : 1;
}
