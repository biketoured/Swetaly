// All checker thresholds in one place. The numbers are the Italian course's (its proposals/checker-rules.md): most are
// judgement, not research, and none has been tried on Greek yet.

// Per lesson block, by path position (1-based). The first block whose `upTo` >= position applies.
export const BLOCKS = [
  { upTo: 3,   newMax: 8,  rereadMin: 0.95, firstReadMin: null, tokens: [40, 80],   wordsPerLine: 8,  sideShare: 0.05, ownUsesMin: 3, swedishNarration: true },
  { upTo: 11,  newMax: 10, rereadMin: 0.95, firstReadMin: null, tokens: [40, 80],   wordsPerLine: 8,  sideShare: 0.05, ownUsesMin: 2, swedishNarration: true },
  { upTo: 30,  newMax: 15, rereadMin: 0.98, firstReadMin: null, tokens: [80, 150],  wordsPerLine: 10, sideShare: 0.02, ownUsesMin: 2, swedishNarration: true },
  { upTo: 50,  newMax: 15, rereadMin: 0.98, firstReadMin: 0.85, tokens: [80, 150],  wordsPerLine: 14, sideShare: 0.02, ownUsesMin: 2, swedishNarration: false },
  { upTo: 999, newMax: 15, rereadMin: 0.98, firstReadMin: 0.88, tokens: [200, 300], wordsPerLine: 18, sideShare: 0.02, ownUsesMin: 2, swedishNarration: false },
];

export const CONFIG = {
  newWordsHardMax: 15,          // block above this, whatever the block says
  fillerNewMax: 0,              // extra lessons teach no words: unfamiliar ones are side words
  lengthBlockFactor: 1.5,       // block when a story is longer than 1.5 × the block's upper limit
  cognateShareWarn: 0.20,       // warn when cognates are more than 20% of tokens
  sideTypesWarn: 3,
  sideTypesBlock: 5,            // core lessons
  fillerSideTypesBlock: 6,      // extra lessons, where all unfamiliar words are side words; they skip the warn at 4
  sidePromoteAfterLessons: 3,   // a side word declared in this many lessons → "promote it to a new word"
  grammarNewWarn: 2,            // new grammar points per lesson: warn at 2
  grammarNewBlock: 3,           //                                 block at 3
  specialsWarn: 2,              // more than 1 new special → warn
  pronunciationWarn: 2,         // more than 1 new pronunciation point → warn
  recycleWindow: 7,             // each new word should reappear in the story of …
  recycleMinLessons: 2,         // … at least 2 of the next 7 lessons. Never force a word into a story for this.
  owedSoonLessons: 4,           // list the owed words due within the next 4 lessons
  neverReusedWindow: 20,        // a new word unseen in the next 20 lessons → warn
  lightSpeakingUpTo: 6,         // lessons 1–6: speak items are listen-and-repeat (mode: repeat), not FSRS reviews (fsrs: false)
  grammarWordPos: ['article', 'prep', 'pronoun', 'conj'],  // never allowed as known_words …
  knownGrammarWords: [],        // … except these
  latinWords: [],               // words with Latin letters that may stand in Greek text (wifi …), lower case
};

export function blockFor(position) {
  return BLOCKS.find(b => position <= b.upTo);
}
