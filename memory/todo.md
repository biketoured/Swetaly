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
- [x] (2026-12-05, done 2026-12-05) **Round-2 decisions Q6–Q16** recorded in docs/architecture.md and project-overview.md (Q6 sv-only content, en empty with fallback; Q7 one scheduler; Q8 keep neutral; Q9 keep self-rating for vocabulary; Q11 flag colour picked by Claude; Q12 same-pattern trios only; Q13 lesson "dessert"; Q14 later; Q15 Edvard on his own; Q16 yes).
- [x] (2026-12-05, done 2026-12-05) **Round-2 G1–G21 all approved** (G18 adjusted: no dialogue, ends with dessert). Recorded in docs/architecture.md §3.
- [x] (2026-12-05, done 2026-12-05) **"Your words" design (Q10, W1–W5)** approved; in docs/architecture.md §4 and §6.
- [x] (2026-12-05, done 2026-12-05) **Repo structure** approved: `docs/repo-structure.md` (Bulletproof React adapted; content/ for Edvard, src/core pure engine). Folders are created as they are needed.
- [x] (2026-12-05, done 2026-12-05) **v1 list and "not" list** drafted: `docs/v1-scope.md`. Edvard to read; go/stop criteria (N3) still his to set.
- [x] (2026-12-05, done 2026-12-05) **Lesson 1 review:** Claude's L001 archived as an example with the panel fixes applied; Edvard will write the real stories.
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
- [x] (2026-12-05, done 2026-12-05) **Known-words idea dropped** by Edvard after the panel: all words kept in A1. Per-lesson `known_words` (same spelling as Swedish) replaces it.
- [ ] (2026-12-05) **Edvard writes the first story** in `content/drafts/` from `content/templates/lesson-builder.md` (example: `content/archive/L001-example/L001-lesson-builder.md`). Claude then builds the YAML lesson around it.
- [ ] (2026-12-05) **impara-italiano benchmark (Q15):** Edvard tries it on his own (English interface) and brings his insights to the project.
- [ ] (2026-12-05) Screenshots of a Frantastique story lesson, if he has access.
- [ ] (2026-12-05) First batch of cultural excerpts and quotes he likes, with sources.

## Content test, before code (panel F1)
- [ ] (2026-12-05) Write 5 lessons as plain text (story chapter, words, a verb trio, a peculiarity, a Swedish-Italian contrast), and time how long each takes to draft and edit (panel N4).
- [ ] (2026-12-05) Edvard uses them daily for 2 weeks and notes which days he opened them unprompted and which parts he skipped.

## Build tasks (after the decisions above)
- [x] (2026-12-05, done 2026-12-05) Install Node.js LTS (v26.14.0).
- [ ] (2026-12-05) Set up the git repository and push it to a private GitHub repo. The local repo was initialised 2026-12-05; the GitHub connection is pending.
- [x] (2026-12-05, done 2026-12-06) Phone test page `tools/speech-test/` built and run twice on Edvard's OnePlus 12. Results in long memory ("Phone test results"). Open follow-ups: retest persistent storage after the PWA is installed; test speech recognition with a beginner's accent.
- [ ] (2026-12-05) Hosting and updates (panel N6): HTTPS is needed for the mic. USB port forwarding or a free static host (publishing needs Edvard's OK). New content versions must not break progress.
- [ ] (2026-12-05) Content file format with permanent IDs (A2), the validation script, and a preview mode (B2).
- [ ] (2026-12-05) Local event log as the master record (A1), persistent storage, and export/import (A3).
- [ ] (2026-12-05) FSRS library (e.g. ts-fsrs; check license and maintenance), plus a fake clock and simulated learner (A6).
- [ ] (2026-12-05) Find an A1 Italian word list (≈500 words) and check its license.
- [ ] (2026-12-05) Draft the list of A1 grammar concepts.
- [ ] (2026-12-05) Prototype: a 5-lesson vertical slice end to end (F2), with a checkpoint at lesson 15.

---

# LONG TERM

- [ ] (2026-12-05) **A2 idea (Edvard):** at A2, reduce or remove words the learner should already know or can infer from context. Reference list: `proposals/frequent-words.md`. Panel cautions: never grammar words; understanding ≠ producing.

## Learning-engine layers (tune on logged data first)
- [ ] (2026-12-05) **4-week log check (Q8, Q9):** how often "I don't know" hits already-learned cards, and how self-ratings compare with checked answers for the same words. Also (from the "Your words" panel): how many ●-words have failing grammar items for their forms (e.g. parlare ● while parlo fails); how often the "Your words" list is opened (needs a screen-view event; PM: under once a week → no more investment).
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
- [ ] (2026-12-05) **From repo round 2, §3 "Later" (Edvard, 2026-12-05):**
  - Scripted dialogues where you play a story character (Q14; same as N5).
  - Film or song clips as the lesson "dessert", if rights can be cleared (Q13).
  - Word-by-word read-along highlighting (needs pre-recorded audio with timings).
  - Pre-recorded audio named by a fingerprint of the Italian sentence. Free browser voices for testing; a paid voice (e.g. Azure) before going public, never the free Edge voices (unclear rights).
  - Optional AI re-check of rejected answers with the learner's own key, which can only accept. Off by default; privacy notice; never in the main flow.
  - Placement and skip-ahead tests (also C8). "I already know this" marking (recognition only). Next interval on grade buttons (advanced view). Import your own texts or a class word list. Anki export with typed-answer cards. Coverage vs an Italian frequency list (builds on R11).
  - Content rule: dialect forms get "that's Calabrian; standard is …", not "wrong".
- [ ] (2026-12-05) **Maybe: a Frantastique-like feed** with three sections (lesson / speaking with an AI bot / feedback on the lesson). Edvard is undecided. An AI bot means per-user API costs and needs spending caps (N7).

## Business (before any public launch)
- [ ] (2026-12-05) **Pricing anchors (repo round 2, RET):** HSK Nest €10/month; Babbel ≈ €96/year; vendor data: year-one Education payer ≈ $23. Points to pricing well below Babbel.
- [ ] (2026-12-05) Copyright check of the excerpts.
- [ ] (2026-12-05) Market-size check (N9), payment channel and refund policy (N8), spending caps on cloud services (N7).
- [ ] (2026-12-05) Free/paid line (E1), pricing (E2; personas want monthly or 6-month options too), newsletter demand test (E3).
- [ ] (2026-12-05) Paywall, accounts and sync design.
- [ ] (2026-12-05) **Public-release gate (legal, repo round 2):** license inventory checked on every build, THIRD-PARTY-NOTICES + in-app Licences screen, privacy policy and Google Play Data safety form, in-app "delete all data", Swedish terms of sale with 14-day cancellation, accessibility-law check. A lawyer reviews terms of sale and the excerpt list.
- [ ] (2026-12-06) **Speaking exercises, two open choices** (decide when they are built): after a recognition mismatch, may the learner self-rate, or only retry? Do speaking results update FSRS at all? Context: architecture §4 "Speaking with speech recognition".
- [ ] (2026-12-06) **Lesson-authoring workflow (Edvard's big request).** Goal: write lessons 1 → 100 one by one, together. Loop per lesson: (1) Claude proposes a simple idea based on difficulty and earlier lessons → (2) Edvard says what he wants → (3) Claude drafts and asks what it can't solve by search/common sense → (4) Edvard answers → (5) refined draft → (6) Edvard's feedback → done. Lessons 1–10: max ~10 new words each, only basic vocabulary (greetings, per favore, mi piace, andare …) plus a few fun side words; more varied stories (e.g. Pizzeria Sorpresa) after the ~50 core words. Review in a one-page scroll layout like the phone test page. Inspiration allowed from the shared repos (impara-italiano, Anki-Android, hsknest, zmaj, marko). Status: Claude asked Edvard 10 setup questions (2026-12-06); build after answers.
- [x] (2026-12-06, done 2026-12-06) Version C put into L00X and L00X archived (commit ca70c5d).
- [ ] (2026-12-06) **Edvard: answer step 2 for L001** in `content/drafts/L001.md` §2 (keep, change or replace the idea).
- [ ] (2026-12-06) **Edvard: reference exam for the A1 claim.** CILS A1 (the strictest: past tense + imperative), CERT.IT or CELI? See `docs/curriculum.md`.
- [ ] (2026-12-06) **Legal panel: word-list terms.** De Mauro NVdB is all-rights-reserved and Kelly is CC BY-NC-SA. Both are used as internal references only and are never committed or shipped. Confirm this is fine.
- [ ] (2026-12-06) **Edvard: open questions in the world files** (`content/world/*.yaml`, the `open:` lists): Roger's age/job/village, the students' city, characters for the hotel, road trip and Sicily arcs.
