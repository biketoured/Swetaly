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
  /** Pass mark: share right at the first try on checked exercises (Edvard, 2026-12-10). */
  passMark: 0.6,
  /** A wrong exercise or an "Igen" word comes back at most once more in the same lesson. */
  maxAttempts: 2,
  /** "Vet inte": no FSRS change, but the word is due again within this many days (decided 2026-12-05: 1–3). */
  dontKnowDueDays: 1,
  /** A word forgotten this many times (FSRS lapses, either memory) is a leech: listed in Settings (v1-scope).
   *  Edvard, 2026-12-10: 8, like Anki (was Claude's 5). */
  leechLapses: 8,
  /** The dojo shows learning cards that fall due within this many minutes (as Anki's learn-ahead limit). */
  learnAheadMinutes: 20,
  /** "Lägg till fler ord" (Edvard, 2026-12-10): allowed while the words due within `windowDays` are fewer than
   *  `maxDueShare` of the words with a card. */
  moreWords: { windowDays: 3, maxDueShare: 0.15 },
} as const;
