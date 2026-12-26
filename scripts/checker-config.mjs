// All checker thresholds in one place (architecture rule 8: tunables live in config).
// Source: proposals/checker-rules.md (SLA researcher, 2026-12-06). Most numbers are judgement,
// not research: retune them from the logs after ~10 lessons (lookups per 100 tokens).

// Per lesson block, by path position (1-based). The first block whose `upTo` >= position applies.
export const BLOCKS = [
  { upTo: 3,   newMax: 8,  rereadMin: 0.95, firstReadMin: null, tokens: [40, 80],   wordsPerLine: 8,  sideShare: 0.05, ownUsesMin: 3, swedishNarration: true },
  // upTo 11 (was 10): the 2026-12-08 renumbering put the meeting lesson (core #8) at L011; this keeps every written
  // lesson in the block it was checked against before.
  { upTo: 11,  newMax: 10, rereadMin: 0.95, firstReadMin: null, tokens: [40, 80],   wordsPerLine: 8,  sideShare: 0.05, ownUsesMin: 2, swedishNarration: true },
  // swedishNarration true up to L030 (Edvard, 2026-12-09: "we need a wider vocab before narrating everything in italian")
  { upTo: 30,  newMax: 15, rereadMin: 0.98, firstReadMin: null, tokens: [80, 150],  wordsPerLine: 10, sideShare: 0.02, ownUsesMin: 2, swedishNarration: true },
  // tokens 80–150 up to L050 (Edvard, 2026-12-26): the narration stays Swedish with a few short Italian lines, which count here
  { upTo: 50,  newMax: 15, rereadMin: 0.98, firstReadMin: 0.85, tokens: [80, 150],  wordsPerLine: 14, sideShare: 0.02, ownUsesMin: 2, swedishNarration: false },
  { upTo: 999, newMax: 15, rereadMin: 0.98, firstReadMin: 0.88, tokens: [200, 300], wordsPerLine: 18, sideShare: 0.02, ownUsesMin: 2, swedishNarration: false },
];

export const CONFIG = {
  newWordsHardMax: 15,          // block above this, whatever the block says (Edvard, 2026-12-06: 10; raised to 15 on 2026-12-09, L014:
                                // "New words are allowed to be 15 maximum, and they are all repeated in the anki interface of the lesson").
                                // From L012 the target is 10–15 (Edvard, 2026-12-21: "Keep 10-15 as a target";
                                // about 1 000 words over the course), so those blocks' newMax is 15 and only the beginner blocks (8, 10) warn earlier.
  fillerNewMax: 0,              // filler (extra) lessons teach no words: unfamiliar ones are side words (Edvard, 2026-12-22) — block above
  lengthBlockFactor: 1.5,       // block when a story is longer than 1.5 × the block's upper limit
  cognateShareWarn: 0.20,       // warn when cognates are more than 20% of tokens
  sideTypesWarn: 3,
  sideTypesBlock: 5,            // core lessons
  fillerSideTypesBlock: 6,      // extra lessons, where all unfamiliar words are side words (Edvard, 2026-12-24); they skip the warn at 4
  sidePromoteAfterLessons: 3,   // a side word declared in this many lessons → "promote it to a new word"
  grammarNewWarn: 2,            // new grammar points per lesson: warn at 2
  grammarNewBlock: 3,           //                                 block at 3
  specialsWarn: 2,              // more than 1 new special → warn
  pronunciationWarn: 2,         // more than 1 new pronunciation point → warn
  recycleWindow: 7,             // each new word should reappear in the story of …
  recycleMinLessons: 2,         // … at least 2 of the next 7 lessons (was 5; Edvard, 2026-12-10: "Let's not force words to be in the story.
                                // IT REMOVES the AUTHENTICITY of the stories ... Raise the use-within x lessons by two").
                                // Counts written lessons; no filler (E) lesson is written yet, so today that means core lessons.
  owedSoonLessons: 4,           // before each lesson, list the owed words due within the next 4 lessons (Edvard, 2026-12-10)
  neverReusedWindow: 20,        // a new word unseen in the next 20 lessons → warn
  lightSpeakingUpTo: 6,         // lessons 1–6 (was 1–5 before the 2026-12-08 renumbering: the same five core lessons L001–L003, L005, L006): speak items are listen-and-repeat (mode: repeat), not FSRS reviews (fsrs: false) (Edvard, 2026-12-06)
  grammarWordPos: ['article', 'prep', 'pronoun', 'conj'],  // never allowed as known_words (content rule 5) …
  knownGrammarWords: ['w-e', 'w-un'],   // … except these. Edvard, 2026-12-06: "e" is "an easy word that most swedes kind of know about";
                                        // 2026-12-06: "Una and uno is easy for swedes so I do not think it needs to be taught" (w-un = un/una/uno/un')
};

export function blockFor(position) {
  return BLOCKS.find(b => position <= b.upTo);
}
