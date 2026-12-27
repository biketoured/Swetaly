# Hippolangus — project overview

A phone app for learning Italian from Swedish, built for learning, not for distraction. Hippolangus is a placeholder name.

**Status:** app v1 runs (a PWA in `app/`, tested by Edvard on his phone through the test site). Lessons are written one by one with the lesson loop; L001–L015 exist (core slots only so far). Open work is in `memory/todo.md`.

## 1. Purpose and principles
- **For Swedes:** explanations, contrasts and false friends written for Swedish speakers (fönster/finestra). Niche: Swedish adults interested in Italian language and some culture.
- **Stories first:** every lesson is built around a short story, in the spirit of Frantastique; density and spaced repetition in the spirit of Anki. Own design.
- **Only what helps learning:** a bit addictive is fine if it serves learning. No flattery, no guilt, no over-the-top celebration; mild colours plus one accent.
- **No hostage-taking:** export, reviews and accessibility stay free; stories are never locked; no "you'll forget X".
- **More grammar than typical apps**, taught through patterns and explained for Swedes.
- **Desserts:** each lesson ends with a short fact or quote (etymology, culture).
- A paywall may come much later, and generously.

## 2. Scope
- Target: **A1**, in 100 lesson slots: 71 core lessons (L) with new material and 29 fillers (E) that mostly recycle. Order checked against course syllabi and CILS A1 (`docs/curriculum.md`, `content/curriculum.yaml`).
- One language pair (Swedish → Italian), content in Swedish only for now. A Greek pilot for Edvard alone lives beside it in `greek/`.
- User so far: Edvard. Friends test later, after a native check.
- What's in and out of v1: `docs/v1-scope.md`.

## 3. A lesson
- Story chapters with Swedish narration (a few short Italian lines from L032) and Italian dialogue; tap any word for its meaning, audio, grammar and verb tree.
- Exercises after each chapter: multiple choice, gap fill, typed translation, dictation, verb grid, light speaking (listen and repeat).
- Word cards for the lesson's new words, 3–5 due old words, and a few grammar questions.
- A dessert at the end. Passed at 60% right at the first try; then the next lesson opens.

## 4. Practice outside lessons (Ordlista)
- **Word dojo:** Anki-style recognition review (Italian → Swedish) of due words.
- **Writing dojo:** Swedish → Italian, typed, at most 15 words a day.
- **Grammar dojo:** drills built from the lessons' grammar points (articles, verb forms, prepositions).
- Words are **känt** when recognition is stable (21 days) and **bemästrat** when production is too.

## 5. How it learns
- **FSRS** (Anki's algorithm, ts-fsrs) schedules two memories per word: recognise and produce. Grammar points are scheduled in pools of answers.
- **The event log is the master record:** every answer, lookup and undo is stored on the phone; progress is rebuilt from it, so rules can change later and be replayed.
- Later, tuned on real logs: answer strength, Focus/Chill weighting, weakness per grammar point, level criteria.

## 6. Content pipeline
- Content is YAML in `content/` (format: `content/README.md`, `docs/content-model.md`), compiled to `app/public/content.json`.
- The checker (`npm run check:content`) blocks untaught words, budget overruns and wrong curriculum order.
- Lessons are made with the lesson loop (`docs/lesson-workflow.md`, `/lesson-loop`): Claude drafts, 7 reviewer agents comment, Edvard steers at steps 2, 4 and 6.
- A native speaker checks the Italian at about L020 (`content/checks-pending.md`).

## 7. Technology
- React + TypeScript + Vite PWA, offline, IndexedDB, Chrome on Android. Details: `docs/architecture.md`, `docs/app-build-plan.md`, `docs/grammar-dojo.md`.
- Code in the private repo biketoured/Swetaly; the built app is published to the public test repo biketoured/italianized (GitHub Pages).
- Repo layout: `docs/repo-structure.md`.

## 8. Later
Accounts and sync, hearts and coins (gated; streaks became the pizza collection), speech recognition, English content, more language pairs, word games, pronunciation and grammar-book pages, placement tests, app stores. See the long-term part of `memory/todo.md`.
