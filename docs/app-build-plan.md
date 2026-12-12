# v1 app: how it works

- **Where:** `app/`, its own npm project (Vite + React + TypeScript, Vitest, Oxlint, a PWA plugin). The content tools in `scripts/` build `app/public/content.json` from `content/` (`scripts/build-app-content.mjs`).
- **Run:** add `C:\Program Files\nodejs` to PATH, then in `app/`: `npm install`, `npm run dev`; `npm run check` before every commit; `npm run web` builds the test site into `.web/` (never pushes).
- **Who writes content:** Edvard and the lesson loop. The app only reads the compiled JSON.

## Engine rules
- **Words:** two FSRS cards per word, recognise (it → sv) and produce (sv → it). Only a lesson's `new_words` get cards; cognates (`known_words`) and side words don't, unless the learner adds them with "Lägg till fler ord". A word is met (gets cards) at its first graded answer.
- **Levels:** **känt** = recognition stability ≥ 21 days, or tagged "Kan redan". **bemästrat** = production stability ≥ 21 days and at least one checked correct production answer. The production level shown is never above the recognition level.
- **Lesson flow:** start → "Tidigare…" (the lesson's `previously:` lines, read aloud once, skippable) → chapters (today's grammar marked with colour and underline, from the point's `covers:`) → exercises → reviews and grammar → word cards → dessert → `ending:` lines → score.
- **Lesson mix:** all new words, 3–5 due old words picked at random, grammar questions (2 in a core lesson, up to 6 in an E lesson), and a repeat of every word answered Igen (after the next three cards). Old words by stage: recognition card until känt, then a typed production exercise.
- **Pass mark:** 60% right at the first try on checked exercises. "Vet inte", clue answers and "almost" are not right; self-ratings and speaking don't count. Passing opens the next lesson; an E lesson opens when the lesson before it is passed. Replays of passed lessons are practice only (no FSRS update).
- **Dojos:** word dojo (recognition), writing dojo (production, ≤ 15 a day, from recognition stability 10 days), grammar dojo (`docs/grammar-dojo.md`). Three-card rule everywhere: the next three cards are fixed. "Ångra" only in lessons and the word dojo (Edvard, 2026-12-12); the grammar and writing dojos keep "Jag hade rätt".
- **Every same-day answer feeds FSRS** (ts-fsrs defaults, retention 0.90). Numbers live in `app/src/engine/config.ts`.

## Grading rules
- **Which card an exercise updates:** typed translation and verb grid → produce; multiple choice, gap fill and dictation → recognise; speaking → nothing.
- **Exercise → word links** are found automatically: the lesson's taught words are found in the correct answer through their forms. There is no `tests:` field.
- **Per-word grade in a sentence:** typed answers give each linked word Bra if its form appears in what was typed (accents ignored), else Igen; in choice and gap exercises all linked words get the exercise's grade. "Almost" (meaning-changing accent or double consonant) = Svårt. "Vet inte" = no FSRS update, due again in 1 day.
- **Verb grid:** 2–3 random blanks, one FSRS answer per blank; the grid counts as one exercise, right only if every blank is right.
- **Production answers before känt** still update the produce card (real evidence); production *reviews* are only scheduled for känt words.

## How it fails, and who finds out
- **Broken content:** the content build stops with the file named, and the old `content.json` stays.
- **Storage refused or full:** a banner on every screen; the lesson goes on in memory and saving is retried with the next answer or every 10 seconds. Closing the app before that loses those answers. Backups are the safety net.
- **New content version:** progress is keyed by permanent IDs; an answer pointing to a removed word stays in the log and is ignored; a test loads an old log with new content.
- **Scheduler bug:** fix the rule and replay the log; nothing is lost.

## Not built yet
Speech recognition, and the items in `memory/todo.md`.
