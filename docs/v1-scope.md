# v1: what's in, what's out (2026-12-05)

- **Purpose:** this page stops scope creep (panel Q16).
- **The rule:** anything new that goes **in** must push something else **out**, or wait for v2. Edvard decides.
- **v1 =** about 50 A1 lessons, for Edvard only, on his Android phone, offline.

## In v1

**Lesson flow (≈8 min)**
1. Story chapter(s):
   - tap a word for its meaning;
   - read-along, sentence by sentence;
   - a speed setting.
2. Exercises:
   - multiple choice;
   - gap fill;
   - typed translation;
   - verb grid (six persons incl. *Lei*);
   - dictation;
   - double-consonant listening;
   - speaking: say it aloud; speech recognition compares the transcript strictly with the target (phone test passed 2026-12-06; see architecture §4).
3. Capped reviews (FSRS due items and repeated grammar mistakes).
4. Vocabulary round with self-rating (ceiling at ◑).
5. Dessert: a fun fact or a quote.

**Learning engine**
- FSRS through ts-fsrs, with two memories per word (understand / produce) and target retention 0.90.
- One scheduler: grammar mistakes become FSRS items.
- Answer checking:
  - accent rules;
  - the typo guard;
  - "I don't know" is neutral;
  - undo of the last answer;
  - "I was right" override.
- 70/30 new/review, review caps, the 4 a.m. day boundary.
- Leeches are re-taught and listed for Edvard.

**Screens**
- Today: one button, load shown in minutes, no backlog numbers.
- The lesson screen.
- Your words, called **Ordlista** (revised 2026-12-09, Edvard): two sections, **Kända ord** (sorted by recognition level) and **Bemästrade ord** (sorted by production level); minimal detail screen; manual "add word". Design: architecture §6.
- **Word dojo** (in v1, Edvard 2026-12-09), inside Ordlista: an Anki-style review of words due by FSRS, for the **recognition** level only. Pure Anki layout, no distractions, a backlog counter that can be switched on. Five buttons: the four grades plus **"I already know this"**, which removes the word from the dojo and tags it as known (recognition). A dojo for production comes in v2.
- **Main menu (merged 2026-12-09):** Lektioner, Ordlista and Inställningar in v1. Later: Ordspel, Grammatik, Uttal (see todo).
- Settings:
  - interface language sv / en (English content falls back to Swedish);
  - font size, button size, reduce motion;
  - speech speed;
  - backup, export and import.

**Foundation**
- Offline PWA.
- Event log as the master record.
- IndexedDB.
- Two-layer backups.
- Updates offered only between lessons.
- Content pipeline:
  - YAML in `content/`, with a validator;
  - native-speaker corrections always win;
  - the build stops on errors.
- Translatable UI (sv + en), and screens that work at 320 px with 200% text.
- `npm run check` = types + lint + tests + content + translations + licenses.

## Out of v1 (not now)
- **Business:** accounts, sync, paywall, pricing, public launch, privacy policy and store listing.
- **Content:** English content, scripted dialogues, film or song clips, CILS exam, placement or skip-ahead tests (long-term plan, Edvard 2026-12-09).
- **Engine:** answer strength, timer, Focus/Chill weighting (the switch is logged only), personal FSRS fitting, a separate mistake scheduler.
- **Interface:**
  - word tiles, swipe gestures;
  - multi-gap texts (later, when lessons are more advanced) and matching exercises (later), Edvard 2026-12-09;
  - search or numbers in the word list;
  - a coverage screen (frequency coverage: wanted, later; Edvard 2026-12-09);
  - a transparency panel;
  - showing the next interval on the grade buttons.
- **Extras:**
  - reminders and notifications;
  - Anki export;
- **Long-term plan (Edvard, 2026-12-09):** arcade word games (menu item "Ordspel"); a **grammar dojo** with articles (*il/lo/la/l'/i/gli/le*) and "put the verb in the right tense for this sentence"; a production dojo (v2).
- **Later, gated (Edvard, 2026-12-09):** streak flame, hearts, and coins called "lire". Gate: Edvard first makes an explicit choice about noise and gamification (how loud and pushy the app may be). Nothing is designed or built before that choice. Accounts are planned too (see Business above).
- **Dropped (Edvard, 2026-12-09):** word-by-word read-along, paid pre-recorded voices, AI re-check of answers, importing your own texts, the dialect rule ("too little payoff for the effort"), true/false exercises, translation in both directions (one direction is enough), impara-italiano's verb tables (Edvard: "Don't use impara").
- **Never:** points, mascots, leaderboards, guilt messages, backlog walls. (Streaks and hearts moved to "Later, gated" on 2026-12-09; before that they were listed here, following the panel's 05-12 consensus.)

## Go / stop
- **Checkpoint (changed 2026-12-07):** a one-sitting usability test of the finished lessons (L001–L009) in the learner test view (deleted 2026-12-12: the app on the test site replaced it), by Edvard on his phone. It replaces the earlier "two weeks of daily use" (Edvard: "No need to have an actual multiday phase for testing").
  - It measures the layout, the flow, minutes per lesson, where he stops and which words he looks up.
  - It does not measure return days or retention.
  - Next step: the same view sent to friends who are beginners. Then the results analyser is worth building (todo).
- **Criteria (N3):** still to be set by Edvard. Example: opened unprompted 5+ days a week; lesson 15 reached within 6 weeks. These need real multi-day use, so they apply to the app or to the friends' test, not to the one-sitting test.
