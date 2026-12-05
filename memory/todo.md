# To-do list

Format: `- [ ] (date added) task — context`. When finished: `- [x] (date added, done date) …`

---

# IMMINENT (short term)

## Decisions needed (Edvard)
- [ ] (2026-12-05) **How "I don't know" works.** It is decided to be neutral; the mechanics are to be confirmed. Claude's proposal:
  - New item: show the answer and keep the item "new".
  - Already-learned item: don't change its FSRS memory, but bring it back next session.
  - Log it in all cases.

  Risk: users may press it to dodge "Again", which makes FSRS overestimate their knowledge.
- [ ] (2026-12-05) **Lesson length vs 5 minutes.** 1–2 stories, their exercises and a vocabulary round probably take 8–12 minutes. Should "5 minutes" be the target, or should lessons be split into parts?
- [ ] (2026-12-05) **How to connect to GitHub.** gh is not installed. Option (a): Edvard creates an empty private repo on github.com and the push logs in through the browser. Option (b): install gh.
- [x] (2026-12-05, done 2026-12-05) HANDOFF.md questions answered; architecture moved to docs/architecture.md; HANDOFF marked superseded.
- [ ] (2026-12-05) **Remaining panel items.** Sections 3–5 of `proposals/panel-final-for-approval.md`: contested items, new items N1–N9, business. The five convergence points are already approved.
- [x] (2026-12-05, done 2026-12-05) Native-speaker check: Edvard knows a handful of Italian speakers. Add `checked_by` to the content files.
- [x] (2026-12-05, done 2026-12-05) PWA decided; Node.js LTS installed.
- [ ] (2026-12-05) **Verb-trio adaptation rules.** Edvard will specify how the exercise scales with level.
- [ ] (2026-12-05) **v1 success and kill criteria (panel N3).** Example: used 5+ days a week for 6 weeks, lesson 15 reached unprompted. Edvard sets the numbers.
- [x] (2026-12-05, done 2026-12-05) A2 wording, A1 word list ≈500, mastery rule → replaced by the FSRS-based "known".
- [x] (2026-12-05, done 2026-12-05) Panel convergence points 1–5 approved.

## Input needed from Edvard
- [ ] (2026-12-05) Screenshots of a Frantastique story lesson, if he has access.
- [ ] (2026-12-05) First batch of cultural excerpts and quotes he likes, with sources.

## Content test, before code (panel F1)
- [ ] (2026-12-05) Write 5 lessons as plain text (story chapter, words, a verb trio, a peculiarity, a Swedish-Italian contrast), and time how long each takes to draft and edit (panel N4).
- [ ] (2026-12-05) Edvard uses them daily for 2 weeks and notes which days he opened them unprompted and which parts he skipped.

## Build tasks (after the decisions above)
- [x] (2026-12-05, done 2026-12-05) Install Node.js LTS (v26.14.0).
- [ ] (2026-12-05) Set up the git repository and push it to a private GitHub repo. The local repo was initialised 2026-12-05; the GitHub connection is pending.
- [ ] (2026-12-05) Speech test page: `it-IT` and `sv-SE` recognition plus Italian TTS voices on Edvard's Android phone in Chrome.
- [ ] (2026-12-05) Hosting and updates (panel N6): HTTPS is needed for the mic. USB port forwarding or a free static host (publishing needs Edvard's OK). New content versions must not break progress.
- [ ] (2026-12-05) Content file format with permanent IDs (A2), the validation script, and a preview mode (B2).
- [ ] (2026-12-05) Local event log as the master record (A1), persistent storage, and export/import (A3).
- [ ] (2026-12-05) FSRS library (e.g. ts-fsrs; check license and maintenance), plus a fake clock and simulated learner (A6).
- [ ] (2026-12-05) Find an A1 Italian word list (≈500 words) and check its license.
- [ ] (2026-12-05) Draft the list of A1 grammar concepts.
- [ ] (2026-12-05) Prototype: a 5-lesson vertical slice end to end (F2), with a checkpoint at lesson 15.

---

# LONG TERM

## Learning-engine layers (tune on logged data first)
- [ ] (2026-12-05) **Answer strength.** Combine mode, response time (if the data shows it predicts forgetting) and "I don't know". The 10-second penalty is dropped.
- [ ] (2026-12-05) **Chill/Focus weighting.** The switch is logged from v1; the weights come later. Focus must not feel like a stopwatch, and Chill must not feel second-class.
- [ ] (2026-12-05) **Weakness layer** per grammar concept and per skill.
- [ ] (2026-12-05) **The 5–6 level criteria and their thresholds.** Draft in project-overview.md §7. Any "A2" claim should be backed by an opt-in blind mock test (panel D6).
- [ ] (2026-12-05) **Weave old words into new exercises** as light reviews (overview §6.6).

## Product (v2 and later)
- [ ] (2026-12-05) Transparency panel, hidden by default (C7). Grammar reference tables (B14). Opt-in goal-date forecast (D3, without forgetting warnings).
- [ ] (2026-12-05) Placement test (C8), hands-free/audio-only mode (C9), human voice recordings (B15), scripted spoken dialogues (N5).
- [ ] (2026-12-05) One opt-in reminder (D5). Check first whether Chrome on Android can schedule local notifications without a push server.
- [ ] (2026-12-05) Honest motivating elements beyond the progress screen.

## Business (before any public launch)
- [ ] (2026-12-05) Copyright check of the excerpts.
- [ ] (2026-12-05) Market-size check (N9), payment channel and refund policy (N8), spending caps on cloud services (N7).
- [ ] (2026-12-05) Free/paid line (E1), pricing (E2; personas want monthly or 6-month options too), newsletter demand test (E3).
- [ ] (2026-12-05) Paywall, accounts and sync design.
