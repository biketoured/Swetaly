# v1 app: build plan (started 2026-12-10)

- **Branch:** `app-v1`, in its own folder (`.claude/worktrees/app-v1`), so the Lesson Builder session keeps `main` in the main folder. Merged into `main` when Edvard says so.
- **Where the app lives:** `app/`, a separate npm project with its own `package.json`. The content tools in `scripts/` stay as they are.
- **Who writes content:** Edvard and the Lesson Builder session. The app only reads compiled JSON.

## Decisions this plan builds on (Edvard, 2026-12-09/10)
- Dojo and lessons are integrated and ready to try in v1 (a deliberate addition to the v1 scope).
- **känt** = recognition stability ≥ 21 days, or tagged with "I already know this". **bemästrat** = production stability ≥ 21 days and at least one checked correct production answer. The production level shown is never higher than the recognition level.
- **Ordlista:** two sections, Kända ord (recognition levels) and Bemästrade ord (production levels). The word detail screen has "undo known" and the editable note.
- **Dojo** (UI name "dojo"): Anki-style recognition review (it → sv) of due words, with a backlog counter you can switch on. Buttons: Igen, Svårt, Bra, Lätt, and "I already know this", which removes the word from the dojo and tags it känt. A production dojo comes in v2.
  - **Three-card rule** (Edvard, 2026-12-12; all dojos and a lesson's word cards): the three cards after the one shown are fixed, so a card answered again, or one that falls due, can't jump in front of them. It comes fourth at the earliest (behind any card more urgent than it), after the others if fewer are left, and at once if it is the last card. In a lesson, a word answered Igen comes back after the next three cards (it was: at the end of the part); wrong exercises still come back at the end of their part.
- **Lesson mix:** all new words, plus 3–5 due old words, plus a repeat of every word answered "igen" in the lesson.
- **Old words in lessons are reviewed by stage:** words not yet känt get a recognition card (self-rated); känt words get a checked production exercise (typed sv → it).
- **Every same-day answer feeds FSRS** (ts-fsrs defaults, target retention 0.90).
- **Exercise → word links are found automatically:** the lesson's taught words are found in the correct answer through their forms. There is no `tests:` field.
- **Passing a lesson:** at least 60% right on checked exercises at the first try. "Vet inte" counts as not right; self-ratings and speaking don't count. Passing unlocks the next lesson; an E lesson opens when the lesson before it is passed.
- **Replays of finished lessons are practice only:** no FSRS update.
- **Tap bar:** meaning, audio, grammar line, the verb tree (only the tapped tense, plus the infinitive), and the note (the author writes a default; the learner can change it in Ordlista).
- **Postponed:** speech recognition, and the design and accessibility extras (320 px at 200% text, a fake test language, and the rest of build list §9).
- **Cost rule:** if the real app costs over 200 kr, or five or more extra hours of Edvard's time, choose an easier option that can still be moved into an app later. Expected cost: **0 kr**; every tool is free and open source.

## Interpretations Claude made (Edvard can veto)
- **Which card an exercise updates:**
  - typed translation sv → it updates **produce**;
  - multiple choice, gap fill (choosing among Italian options), dictation and the word round update **recognise**;
  - speaking updates nothing (postponed).
- **Per-word grade in a sentence exercise:**
  - typed answers: each linked word gets Bra if its form appears in what was typed (accents ignored), else Igen;
  - choice and gap: the linked words of the correct option all get the exercise's grade;
  - "almost" (accent that changes meaning, or a double consonant) = Svårt; "Vet inte" = neutral (no FSRS update, due again within 1–3 days).
- **Which words get cards:** only "taught" words, meaning a lesson's `new_words`. Cognates (`known_words`) and `side_words` never get cards. A word is **met** (gets cards) at its first graded answer, as decided in W3.
- **Production answers before recognition is känt** still update the produce card, because they are real evidence. Production *reviews* are only scheduled for känt words (by stage). The cap applies to the level shown.
- **Grammar mistakes as review items (panel Q7):** postponed. Exercises don't say which grammar point they test, and finding it automatically isn't reliable.

## Build order (each step: tests pass → commit on `app-v1`)
1. **Setup:** Vite + React + TypeScript, Vitest, a PWA plugin, i18next (sv + en keys), one `npm run check` in `app/`.
2. **Content build:** `scripts/build-app-content.mjs` compiles `content/` to `app/public/content.json`. It reuses the learner build's compile code and adds word links per exercise, course order, E/L kind, and word data (forms, notes).
3. **Storage:** an IndexedDB event log (append-only, the master record), settings, backup/export as `.txt` JSON, import, and a snapshot before migrations.
4. **Engine:** the ts-fsrs wrapper, two cards per word, state rebuilt from the log, lesson mix, pass rule and unlocking, dojo queue, känt and bemästrat levels, a config module, and tests with a fake clock.
5. **Answer checking:** port the learner test view's `answer.mjs` with its tests (deleted 2026-12-12; in git history) ("it works good so far").
6. **Screens:** Lektioner (Today, lesson list with locks, the lesson runner moved over from the prototype, tap bar), Ordlista (Kända, Bemästrade, detail, dojo), Inställningar (UI language, font size, speech speed, backup).
7. **Phone:** USB port forwarding from the computer (0 kr, private; `localhost` counts as a secure origin, so the PWA can be installed). A public host only with Edvard's OK.

## How it fails, and who finds out
- **Broken content:** the content build stops with the file named, and the old `content.json` stays.
- **Storage refused or full:** the app shows a banner in Settings and keeps working in memory. Backups are the safety net.
- **A new content version:**
  - progress is keyed by permanent IDs, so it survives new content;
  - an answer that points to a removed word is kept in the log and ignored by the engine;
  - a test loads an old log with new content.
- **Scheduler bug:** the log is the master record, so a fixed rule can be replayed over the full history.

## Progress log (read this first when resuming)
- **Memory note:** this session is isolated in the worktree and can't write `C:\Ego\Hippolangus\memory\`. App progress is logged here; copy it to the memory files when the work is merged or the session leaves the worktree.
- **2026-12-10 00:30, commit 4894ef1:** steps 1–5 done.
  - `app/`: Vite 8 + React 19 + TypeScript 7 + Vitest 5, exact versions.
  - Content build: 94 of 97 exercises linked automatically. The 3 unlinked ones test *un/una*, which is a grammar word with no card.
  - `scripts/lib/compile.mjs` was shared with the learner view (deleted 2026-12-12); its output was byte-identical.
  - Engine: `app/src/engine/`.
  - Storage: `app/src/storage/`.
  - Tests: 27 content-tool + 21 app, all pass; `tsc` clean.
  - Run: add `C:\Program Files\nodejs` to PATH, then `cd app`, `npm install`, `npm run dev`.
- **2026-12-10 00:40, commits 7a34ae7, 4a86f81 and the next one:**
  - Step 6, the screens: Lektioner, the lesson runner, the tap bar, Ordlista, the word screen, the dojo and Settings, all with sv + en texts.
  - The PWA: offline use, with updates offered only on the Lektioner screen.
  - `npm run phone` for USB.
  - The licence check is in `npm run check`.
  - The leech list is in Settings.
  - `docs/content-model.md`.
  - Tests: 27 app (including a whole lesson driven by clicks) + 27 content-tool, all pass; `tsc` clean.
  - Headless Edge smoke test (`.scratch/drive-app.mjs`, not committed): L001 played, the 60% rule held, progress survived a reload, the service worker was active, no overflow at 320 px with 200% text, no JS errors.
- **2026-12-10 night run, commits e839baa and the next one (bug review + screen tests):**
  - Fixed: the dojo showed a just-failed word again before other due words (now: learning cards due now → reviews, lowest recall first → learning cards inside the 20-minute learn-ahead window).
  - Fixed: event ids sorted wrongly after 36 events in the same millisecond (counter now zero-padded).
  - Fixed: the app could draw a screen before the saved history was read. Only the test setup hit this, but the lesson screen decides "practice or not" once, on opening, so the app now waits for the history before drawing anything.
  - New screen tests: undo of an answer, "Jag hade rätt", a practice replay of a passed lesson (no FSRS change), a production review of a känt word, and importing a backup through Settings (again: nothing added; a foreign file: refused).
  - Tests: 34 app + 27 content-tool, all pass; `tsc` clean; licences OK; `vite build` OK; Edge smoke test as before, no JS errors.
  - Checked and found fine: override and undo flows, practice flags, the finish guard, the requeue order, the word screen, Settings import.
- **2026-12-10 day, commits 3db8dbd, abcd123, ae13167, 0055432 and the next one (Edvard's answers to the checklist):**
  - Feedback colours in four tiers; note style setting (Italian words marked `*…*`: bold + italics / dark green / dark blue); leech line 8.
  - Linter: Oxlint in `npm run check` (typescript-eslint doesn't support TypeScript 7). Its first run found that AutoSay spoke from inside render (now an effect) and that story words didn't open with the space key.
  - FSRS tests over eight weeks and a two-month break. Measured: all-Bra reviews on day 0, 2, 13, 59.
  - Hidden words and "Lägg till fler ord" in the dojo (the 15% rule; an unanswered added word counts as due).
  - Verb grid (`verb-grid`): 2–3 random blanks, one FSRS answer per blank; spec in docs/content-model.md P8.
  - Languages postponed (Edvard: the app is for Swedes).
  - Tests: 44 app + 29 content-tool; build OK; Edge smoke test clean.
- **2026-12-11, branch `grammar-dojo` (Edvard: "build the grammar dojo and the grammar logic that we have decided"):**
  - The grammar dojo, grammar questions in lessons, pooled grammar reviews, fair blame for picked options (C4), and example sentences in the verb tree. Everything is in `docs/grammar-dojo.md`.
  - 154 questions from 5 grammar points, found by the build; nothing tagged by hand.
  - Tests: 59 app + 35 content-tool, all pass; `tsc`, Oxlint and licences clean. Headless Edge at 390 px: a whole round of 16 questions, answers kept after a reload, no JS errors, no overflow at 320 px with 200% text.
- **2026-12-11, branch `before-test` (Edvard's answers to the direction review):**
  - "Läs upp hela" removed (A2). Each line keeps its own speaker button.
  - A banner on every screen when answers can't be saved (A3). The lesson goes on, the answers stay in memory, and they are saved again with the next answer or every 10 seconds. Closing the app before that loses them.
  - A word met in a lesson that was left early reaches the dojo the next day (A4).
  - The Swedish prompt never shows the Italian answer (C1): `scripts/lib/prompts.mjs`; exceptions with `prompt:` in `content/words/a1.yaml`.
  - **Skrivdojo** (C2), `#/write`: Swedish → Italian, typed, at most 15 words a day. A word enters at 10 days' recognition stability. Numbers in `engine/config.ts` (`writeDojo`).
  - Tests: 68 app + 38 content-tool; `tsc` and Oxlint clean.
- **2026-12-11, also on `before-test`:**
  - **Ledtråd** (C6; `engine/hint.ts`): a button on every typed answer (not the verb grid). Grey letters in the empty field, gone while the learner types. First tap: the first letter of each word; second tap: the first word. An article is never shown. A regular verb form shows its ending.
  - A right answer with a clue is Svårt at best (result `hint`), so it doesn't count towards the 60%, like "almost". In a grammar point's pool it is worth half (`grammar.hinted`).
  - **Old words in a lesson are picked at random** among the due ones (C3).
  - **Prepositions in the grammar dojo** (P2): 35 questions with the buttons *di, a, in, per*, from L012. Lines where two buttons would be right are skipped in `g-prep-di-a-in.yaml`.
  - Tests: 80 app + 39 content-tool.
- **NEXT (not started; each needs Edvard or real content):**
  - test on the phone over USB (Edvard);
  - P1 `tables` for irregular verbs (Lesson Builder, native-checked);
  - P2 and P3 (proposals in docs/content-model.md);
  - speech recognition and design extras (postponed by Edvard);
  - merging app-v1 into main (Edvard's call).
