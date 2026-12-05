# To-do list

Format: `- [ ] (date added) task — context`. When finished: `- [x] (date added, done date) …`

---

# IMMINENT (short term)

## Decisions needed (Edvard)
- [x] (2026-12-05, done 2026-12-05) "I don't know": no FSRS penalty, due again within 1–3 days.
- [x] (2026-12-05, done 2026-12-05) Lesson length: about 8 minutes, with an ET per activity.
- [x] (2026-12-05, done 2026-12-05) GitHub connection: repo `biketoured/Swetaly`.
- [x] (2026-12-05, done 2026-12-05) Two FSRS memories per word (recognise + produce).
- [x] (2026-12-05, done 2026-12-05) "Your words" list in v1: red→green by strength, blue for unseen/new, plus a text label for colour-blind users.
- [x] (2026-12-05, done 2026-12-05) Panel expanded to 21 members, saved as `.claude/agents/*.md` with charter `panel/charter.md`. Check in a new session that the agents appear (they may only load at session start).
- [ ] (2026-12-05) **Next task for the full panel**, with all 21 members per Edvard. Waiting for Edvard to name it.
- [ ] (2026-12-05) **Push to GitHub is blocked by Claude Code's safety check** (2 attempts). Edvard should run `git push` himself or allow it in the permission settings. Local commits are ahead of origin.
- [x] (2026-12-05, done 2026-12-05) Explanations follow the UL (the UL + TL model).
- [ ] (2026-12-05) **What English-UL users get instead of the Swedish contrastive notes.** With UL = English, the Swedish-specific notes (fönster/finestra) don't apply. Options: English–Italian contrasts, notes shown only when UL = sv, or English UL as a secondary "lite" version. Also: is the UL switch a v1 must, given it doubles the translation work?
- [x] (2026-12-05, done 2026-12-05) **Panel round on 5 repos** (impara-italiano, Anki-Android, hsknest, zmaj, marko). All 21 answered.
- [ ] (2026-12-05) **Approve round-2 repo proposals:** G1–G21 and decisions Q6–Q16 in `proposals/repo-review-2-final.md`. Q6 (English content in v1?) blocks the content schema.
- [ ] (2026-12-05) **Write the v1 list and the "not" list** (panel Q16), after Edvard's round-2 decisions. Rule: a new item must push one out.
- [ ] (2026-12-05) **Palette roles and `--text-muted`.** `#242320` is nearly the same as `--text` (contrast 15.1 vs 16.7). The commented-out `#7A7260` (4.58) is a real muted. Confirm the role mapping in docs/architecture.md §9a.
- [ ] (2026-12-05) **Repo name vs app name.** The GitHub repo is called "Swetaly" and the project folder "Hippolangus". Is Swetaly the new app name?
- [ ] (2026-12-05) **ET table.** Draft expected times per activity type (e.g. multiple choice ≈ 10 s, typed translation ≈ 20 s, story chapter ≈ 60–120 s). Calibrate later against the response times in the event log.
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
- [ ] (2026-12-05) Speech test page: `it-IT` and `sv-SE` recognition plus Italian TTS voices on Edvard's Android phone in Chrome. Also test (from repo round 2): are double consonants (caro/carro, sono/sonno) clearly audible; do sentence-level start/end events fire reliably (word-level `boundary` events are reported unreliable); does sharing a backup file through the Android share menu work.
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
- [ ] (2026-12-05) **Maybe: a Frantastique-like feed** with three sections (lesson / speaking with an AI bot / feedback on the lesson). Edvard is undecided. An AI bot means per-user API costs and needs spending caps (N7).

## Business (before any public launch)
- [ ] (2026-12-05) Copyright check of the excerpts.
- [ ] (2026-12-05) Market-size check (N9), payment channel and refund policy (N8), spending caps on cloud services (N7).
- [ ] (2026-12-05) Free/paid line (E1), pricing (E2; personas want monthly or 6-month options too), newsletter demand test (E3).
- [ ] (2026-12-05) Paywall, accounts and sync design.
- [ ] (2026-12-05) **Public-release gate (legal, repo round 2):** license inventory checked on every build, THIRD-PARTY-NOTICES + in-app Licences screen, privacy policy and Google Play Data safety form, in-app "delete all data", Swedish terms of sale with 14-day cancellation, accessibility-law check. A lawyer reviews terms of sale and the excerpt list.
