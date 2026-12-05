# Panel proposals — round 1, merged (2026-12-05)

Nine panel members wrote proposals independently. Duplicates are merged. Each item lists who proposed or supported it.

**Panel:** DEV (app developer), PM (product manager), MKT (market analyst), RET (retention and profitability), and five user personas: KARIN (culture lover, 46), JONAS (Anki power user, 29), AMIRA (busy parent, 38), ELIAS (Erasmus student with a deadline, 22), BENGT (retiree, etymology fan, 68).

---

## A. Foundations: cheap now, expensive to add later

- **A1. Every answer logged, and the log is the master record.** Store each answer with item, result, time taken, Focus/Chill mode, timestamp and content version. Card states are recalculated from this log, so rules (answer strength, weights, criteria) can be changed later and replayed over the history. *DEV, PM, RET*
- **A2. Permanent IDs on all content.** The validation script fails if an ID that has progress attached disappears. *DEV*
- **A3. Protect progress.** Ask the browser for persistent storage, add one-tap export/import (JSON, and later an Anki deck), and a gentle backup reminder. Export is never behind the paywall. *DEV, JONAS, KARIN, RET*
- **A4. Works offline from day one.** A service worker caches the app and the content. *DEV*
- **A5. Paywall plumbing, without a paywall.** A `hasAccess(feature)` check that always returns true in v1, a `tier` field in the content files, and counters for any paid-service usage. *RET*
- **A6. Fake clock and simulated learner.** A test date setting, plus a script that simulates 60 days of answers, so the scheduler can be tested without waiting real days. *DEV*

## B. Content and teaching

- **B1. The sentence is the basic content unit, and the code generates exercises from it.** From one sentence: cloze, translation, listening, dictation and multiple choice, with auto-picked wrong options that can be overridden manually. Roughly 5 exercises per sentence. *DEV*
- **B2. One readable file per lesson, plus a preview mode** that opens any lesson or exercise directly. *DEV*
- **B3. A hand-written "why it's wrong" for each likely wrong answer.** Example: "you used the -ere ending; parlare is an -are verb". *MKT*
- **B4. "Also accepted" lists and an "I was right" button.** The override is logged and flags the sentence for review. *DEV, MKT*
- **B5. Recall first.** Typed or spoken recall is the default exercise; multiple choice is mainly for new items. *MKT*
- **B6. Content written for Swedish speakers.** Shared Latin roots (fönster/finestra), false friends, grammar contrasted with Swedish, and an optional "read more" etymology corner. *PM, BENGT*
- **B7. A serial story with a recurring cast and running jokes.** Chapters end on a hook. The next chapter unlocks when today's reviews are done. *PM, RET, AMIRA, KARIN*
- **B8. "Now you can read this" unlocks.** Excerpts are tagged with the words and grammar they need and unlock when you know them. In v2, a reader shows "you know 93% of this text". *PM, MKT*
- **B9. Excerpt library built on public-domain works first.** Collodi, Verga, Pirandello, proverbs, opera libretti. Film and song quotes stay in personal use until copyright is cleared. *PM, MKT*
- **B10. Practical scenario threads early on.** Food, market and bar; family and Sunday calls; travel and student life. *KARIN, AMIRA, ELIAS, BENGT*
- **B11. How Italians really talk.** Words like *allora*, *dai*, *boh*, *magari*; when to use tu or Lei; regional flavour. *KARIN, AMIRA*
- **B12. "Where is this from?"** After an excerpt, name the film, scene or song, say why it matters, and suggest watching or listening to it. *KARIN*
- **B13. Depth is optional and never blocks progress.** Notes open on a tap, and stories keep moving even if drills lag behind. *PM, BENGT*
- **B14. A browsable grammar reference** (conjugation tables, contractions like *del*/*nella*), linked to your weak spots. *JONAS*
- **B15. Human voice recordings later; computer speech (TTS) in v1.** *KARIN, AMIRA*

## C. Sessions and the learning engine

- **C1. The user controls session length.** Default about 5 minutes. A "one more round" button shows how many extra reviews it adds tomorrow; there is also a length cap and pause/resume. *All five personas, MKT*
- **C2. A gentle welcome back after a break.** Reviews are capped, and the app never says "your path got longer". *AMIRA, KARIN*
- **C3. Drop or narrow the 10-second penalty.** Either apply it only to multiple choice and tap exercises, or drop it entirely. *BENGT, JONAS, AMIRA, DEV, PM*
- **C4. Lighter engine in v1.** Plain FSRS plus re-queuing wrong answers in the same session. Answer strength, Focus/Chill weights, the weakness layer and the level criteria get computed from the A1 log once data exists. *DEV, PM*
- **C5. Fix the clash between the 70/30 split and FSRS due reviews.** Due reviews come first, then a daily cap on new items, the way Anki does it. *DEV*
- **C6. One definition of "known".** Base it on FSRS memory stability instead of a separate "two correct answers on separate days" rule. *JONAS, DEV*
- **C7. Transparency panel, hidden by default.** Shows "why this card now", the FSRS numbers, and a log of why the path changed. *JONAS (Karin wants stats hidden, so it sits behind an "advanced" switch)*
- **C8. Placement test, and the option to test out of lessons.** *JONAS, ELIAS*
- **C9. Audio-only, hands-free mode.** *AMIRA*
- **C10. Accessibility.** Adjustable font size, a slower-speech / "repeat slowly" button, large tap targets. *BENGT*
- **C11. Speaking in v1 = record your own voice and play it back next to the TTS.** Speech recognition is opt-in, with a clear notice that audio goes to Google. *PM, BENGT, KARIN*
- **C12. Speaking is always optional and skippable.** *KARIN*

## D. Motivation and progress

- **D1. An honest progress screen.** Words known, level criteria met, "you can read X% of this chapter". *MKT, RET, ELIAS*
- **D2. Weekly consistency instead of a streak.** For example "4 of the last 7 days", with no message about breaks. *MKT, RET*
- **D3. Forecasts.** "At your pace you reach A2 on [date]" against a goal date the user sets, plus "if you skip 4 days, you will forget about X". *ELIAS, RET*
- **D4. "I can…" statements alongside the CEFR labels.** For example "I can order food" next to "A1". *PM*
- **D5. At most one reminder, opt-in.** Off by default, about content ("chapter 5 is waiting"), and it stops after about 5 ignored days. *RET, KARIN*
- **D6. A monthly blind mock test.** It ignores your history and checks your real level. *ELIAS*

## E. Business (later)

- **E1. Free versus paid.**
  - **Free forever:** the full A1 path, all reviews, TTS, browser speech, export, accessibility, stats.
  - **Paid:** A2 and up, story and culture packs, cloud speech scoring, AI-graded writing, new language pairs.

  *RET, all personas*
- **E2. Pricing.** An annual plan plus lifetime per language pair, possibly a fixed-term "pack" (e.g. 6 months), and no cheap monthly plan. Personas suggested 400–800 SEK/year and 700–1,200 SEK lifetime; RET suggests 600 SEK/year and 1,500 SEK lifetime. *RET, KARIN, BENGT, JONAS, ELIAS*
- **E3. A free weekly newsletter to test demand before any launch.** *PM*
- **E4. Position the app as "human-checked", with visible sources.** Never claim "no AI". *MKT*
- **E5. Positioning sentence:** "Five minutes of Italian a day that you would read even if you weren't learning." *PM*

## F. Process

- **F1. Test the content before the code.** Write 5 lessons as plain text and use them yourself for 2 weeks. *PM*
- **F2. Build a 5-lesson vertical slice first, with a checkpoint at lesson 15.** *DEV, PM*
- **F3. Pick one source of truth: HANDOFF.md or project-overview.md.** *DEV*

## Rejected by the panel (do NOT do)

- An AI conversation partner, or real speech grading, in v1 (cost, quality, funded competitors). *MKT, PM*
- Video or TV immersion (licensing). *MKT*
- Leaderboards, community features, many languages early. *MKT, PM, RET*
- Hearts or energy limits, streak repair, guilt notifications, paywalled reviews, trial traps. *RET, all personas*
- In v1: analytics, a feedback backend, 10 synthetic personas (pointless with one user). *DEV*

## Tensions to resolve

1. **Session length.** Bengt, Jonas and Elias want long sessions. Karin wants a cap. → C1 offers both.
2. **Stats visibility.** Jonas wants everything visible; Karin wants it hidden. → C7: hidden by default.
3. **Grammar timing.** Amira: "grammar after I've used the phrase". Jonas: "tables, please". → Open.
4. **The PM wants to remove competitive elements entirely, but Edvard asked for a Focus ("competitive") mode.** Focus is self-competition, not leaderboards, so these may be compatible.
5. **CEFR labels.** The PM warns that "A2" invites scrutiny; Elias wants exactly that measurable target. → D4: both.
