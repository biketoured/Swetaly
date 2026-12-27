// Every tunable number in one place (architecture rule 8). Changing one here and replaying the log
// re-derives all progress, because the event log is the master record.
export const CONFIG = {
  /** FSRS target recall (decided 2026-12-05). */
  requestRetention: 0.9,
  /** The learning day starts at 04:00 local time (panel R6). */
  dayStartHour: 4,
  /** "känt" (recognition) and "bemästrat" (production): stability in days (Edvard, 2026-12-10: 21 days). */
  knownStabilityDays: 21,
  /**
   * Level bands for Ordlista, in stability days: below 3 = ◯, 3–10 = ◔, 10–21 = ◑, ≥ 21 = ●.
   * The 3 and 10 are Claude's proposal (2026-12-10); only the 21 is decided.
   */
  levelBands: [3, 10, 21] as const,
  /** Old due words reviewed inside a lesson (Edvard, 2026-12-09: "3–5"). */
  lessonReviews: { min: 3, max: 5 },
  /**
   * Grammar (docs/grammar-dojo.md; Edvard, 2026-12-10/11). The numbers are Claude's proposal:
   *   pool        answers that close one review of a point
   *   good, hard  share right for Bra / Svårt; below that, Igen (from Lexicommons)
   *   minDrills   a point with fewer sentences stays out of the dojo, so it never repeats itself
   *   hinted      what a right answer with a clue is worth (a wrong one is 0, a right one 1)
   *   perLesson   grammar questions in a regular lesson (taken from the lesson's max of 5 reviews) and in an E lesson
   *   growth      the twelve core verbs: share of FSRS's stability growth a passed review keeps (1 = normal; lower =
   *               more repetition). Edvard 2026-12-13: slow 0.4, medium 0.7, other verbs 1.0. Which verb is in
   *               which group: VERB_GROWTH in scripts/lib/drills.mjs (then npm run content). Past reviews are
   *               recalculated too, since progress is replayed from the answer log.
   */
  grammar: { pool: 4, good: 0.85, hard: 0.7, minDrills: 6, hinted: 0.5, perLesson: { core: 2, filler: 6 }, growth: { slow: 0.4, medium: 0.7 } },
  /**
   * The writing dojo (production, Swedish → Greek; Edvard, 2026-12-11: at most 15 words a day). A word enters when
   * its recognition stability reaches `fromStability` days (the review's proposal): normally after two right reviews.
   */
  writeDojo: { perDay: 15, fromStability: 10 },
  /** The lesson end offers a backup when the last one is more than this many days old (Edvard, 2026-12-13: about 14). */
  backupReminderDays: 14,
  /** … and only on these weekdays, so it doesn't follow every lesson (Edvard, 2026-12-26): Sunday 0, Tuesday 2, Thursday 4. */
  backupReminderWeekdays: [0, 2, 4] as readonly number[],
  /** Pass mark: share right at the first try on checked exercises (Edvard, 2026-12-10), weighted by each task's weight. */
  passMark: 0.6,
  /**
   * The lesson-end screen's skills web: progress toward A1, 0–100 % per skill (Edvard, 2026-12-21). Claude's proposal,
   * to tune with real data. These are the Italian course's numbers (71 core lessons reach A1 with 784 words and 49
   * grammar points): the Greek course has only its ten pilot lessons, so its own numbers don't exist yet. The answer
   * counts follow the lessons (per lesson about 3 story questions, 1 dictation, 3 translations, 1 spoken line) times
   * 71 at about 80 % right, plus the dojos for writing and the Uttalsdojo for speaking.
   *   words, grammarPoints  each word or point adds up to 1 as its memory grows toward `full` days of stability
   *   reading … speaking     right first-try answers (almost = half) for 100 %
   */
  a1: { words: 784, grammarPoints: 49, full: 21, reading: 180, listening: 60, writing: 300, speaking: 120, uttalPoints: 3 },
  /**
   * The Uttalsdojo (Edvard, 2026-12-17; proposals/italian-sounds.md). A word's score is the average of the voice
   * score and the self-rating (self only when the voice isn't used); the lesson's score is the average over its words.
   *   pass    a lesson at or above this is done for good (0–100); below it shows "Öva igen"
   *   voice   heard right at try 1, at try 2, not heard after the last try (Claude's numbers, Edvard approved)
   *   self    Svårt / Bra / Lätt (rating 2 / 3 / 4)
   */
  uttal: { pass: 80, voice: [100, 70, 30] as const, self: { 2: 40, 3: 80, 4: 100 } as const },
  /** This many answers in the dojos on one learning day give the ship wind, like a finished lesson (Edvard, 2026-12-27). */
  dojoWind: 10,
  /** A wrong exercise or an "Igen" word comes back at most once more in the same lesson. */
  maxAttempts: 2,
  /** "Vet inte": no FSRS change, but the word is due again within this many days (decided 2026-12-05: 1–3). */
  dontKnowDueDays: 1,
  /** A word forgotten this many times (FSRS lapses, either memory) is a leech: listed in Settings (v1-scope).
   *  Edvard, 2026-12-10: 8, like Anki (was Claude's 5). */
  leechLapses: 8,
  /** The dojo shows learning cards that fall due within this many minutes (as Anki's learn-ahead limit). */
  learnAheadMinutes: 20,
  /** The three-card rule (Edvard, 2026-12-12): in the dojos and a lesson's word cards, the next this many cards are
   *  fixed. A card answered again, or one that falls due, goes in after them at the earliest. */
  lockAhead: 3,
  /** "Lägg till fler ord" (Edvard, 2026-12-10): allowed while the words due within `windowDays` are fewer than
   *  `maxDueShare` of the words with a card. */
  moreWords: { windowDays: 3, maxDueShare: 0.15 },
} as const;
