# v1: what's in, what's out

- **Purpose:** stop scope creep. Anything new that goes in must push something else out, or wait. Edvard decides.
- **v1 =** the app as it runs today, for Edvard (and later a few friends), on an Android phone, offline. No fixed lesson count: it ships when the rest is ready.

## In v1
**Lessons**
- Story chapters: tap a word (meaning, audio, grammar line, verb tree, note); phrases are one tap target; a speaker button per line; speech speed setting; "Ordagrant" word-for-word line.
- Exercises: multiple choice, gap fill, typed translation (with Ledtråd), verb grid, dictation, light speaking (listen and repeat).
- "Tidigare…" (three earlier lines read aloud, skippable); today's grammar marked in the story; a cliffhanger ending after the dessert.
- Word cards (new words, 3–5 due old words), grammar questions, a dessert.
- Pass mark 60%; the next lesson opens; replays are practice only.

**Ordlista and dojos**
- Kända ord and Bemästrade ord, a word screen with the learner's own note and "undo Kan redan".
- Word dojo (recognition, Anki-style, "Kan redan", optional backlog counter, undo, "Lägg till fler ord").
- Writing dojo (production, ≤ 15 a day) and grammar dojo.

**Engine and answers**
- FSRS (ts-fsrs, retention 0.90), two cards per word, the three-card rule, leeches listed in Settings.
- Answer checking: accent rules, typo guard, four feedback tiers, "Vet inte", undo, "Jag hade rätt".
- The 4 a.m. day boundary; no daily review cap.

**Foundation**
- Offline PWA, event log in IndexedDB as the master record, backup and import as `.txt` JSON, updates offered only between lessons.
- Content pipeline with the checker; the build stops on errors.
- UI texts in sv and en keys; screens work at 320 px.
- `npm run check` in `app/` = content build + types + lint + tests + licences.

## Out of v1
- **Business:** accounts, sync, paywall, pricing, public launch, privacy policy, store listing.
- **Content:** English content, scripted dialogues, film or song clips, placement and skip-ahead tests.
- **Engine:** answer strength, timer, Focus/Chill weighting, personal FSRS fitting.
- **Interface:** speech recognition, word tiles, swipe gestures, multi-gap and matching exercises, search or numbers in the word list, frequency coverage, transparency panel, next interval on grade buttons, reminders, Anki export.
- **Long term:** word games (Ordspel), pronunciation pages (Uttal), a grammar book.
- **Later, gated:** hearts, coins ("lire"). Edvard first makes an explicit choice about how loud the app may be. (Streaks became the pizza collection, built 2026-12-22.)
- **Dropped:** word-by-word read-along, paid voices, AI re-check of answers, importing own texts, dialect notes, true/false, two-way translation, impara-italiano material.
- **Never:** points, mascots, leaderboards, guilt messages, backlog walls.

## Go / stop
- Now: Edvard's own phone test on the test site (layout, flow, where he stops, what he looks up).
- Next: a friends' test after a native check (7 lessons).
- Success criteria for real multi-day use are still Edvard's to set (example: opened 5+ days a week; lesson 15 within 6 weeks).
