# Inspiration repos, round 2: factual digest (2026-12-05)

- **Written by:** panel-developer (Anki-Android, Marko, and a second look at Zmaj and HSK Nest) and panel-italian-teacher (impara-italiano).
- **Method:** everything was read through the web; nothing was cloned or run.
- **Earlier digest** of Zmaj and HSK Nest: `repo-review-digest.md`. This file only adds what that one missed.
- **Screenshots:** in a temporary local folder that the caller names in the task.

## License summary

| Repo | Code | Content | Reusable in a closed or paid app? |
|---|---|---|---|
| impara-italiano | **MIT** | CC BY-SA 4.0 (incl. audio) | **Code: yes**, keeping the copyright notice. Content: ShareAlike, so anything adapted must stay BY-SA, which is risky behind a paywall (legal to check) |
| Anki-Android | GPL-3.0 / AGPL / LGPL API | — | No |
| Zmaj | AGPL-3.0 | CC BY-SA 4.0 | No (code) |
| HSK Nest | AGPL-3.0 | mixed | No |
| Marko | MIT | — | Yes, but it isn't a learning app (see below) |

---

## 1. impara-italiano: free browser-based Italian course, A1–C2 (NEW)

**What it is.**
- Static: no account, no backend, offline-capable.
- Interface in Polish (the default), English, Spanish, French and German. No Swedish.
- Very active but young: 319 commits from Oct to Nov 2026, one author, probably built with AI help.
- **Stack:** plain JavaScript (63 modules), localStorage, a service worker and OKLCH colours.
- **Tests:** 944 unit-test assertions, 263 browser-test assertions, mutation tests, 99.3% test coverage and axe-core accessibility checks.

**Features.**
- A **"Today" session of about 10 minutes**: past mistakes, a drill on the weakest topic, and due cards.
- A learning path, a verb conjugator (14 tenses), a 42-entry grammar reference and drills generated from rules.
- **14 scripted spoken conversations**, **shadowing** (record yourself after the narrator, not scored), native-speed listening and **minimal pairs**.
- A CILS B1 exam simulation and a false-friends quiz.
- **A "Coverage" screen** comparing your words with Italian frequency lists.
- **Optional AI re-check of rejected answers using the learner's own API key.** It can only turn a rejection into an acceptance, never the reverse, and this is enforced in code.

**Scheduling.**
- FSRS applies only to words the learner stars, graded with 4 self-rating buttons.
- **Every wrong answer creates a "mistake card" for that exact exercise.** It retires after 2 correct answers in a row.

**Exercises (14 types):** multiple choice, pick several, fill the gap, multi-gap text, translation, **word-tile ordering**, matching, **six-person conjugation**, articles, true/false, **dictation**, pronunciation, **scripted dialogue**, minimal pairs.

**Grammar.**
- Theory blocks typed as `p` / `list` / `contrast` / `trap` / `tip`, plus a table and example sentences.
- **The contrastive notes are written separately for each interface language, not translated.**

**Content.**
- The Italian text and answer keys live in `data/core`. The explanations per interface language live in `data/i18n/<lang>` and are **matched to the core by array position, not by ID**. That is fragile: inserting one exercise shifts every translation after it.
- **Audio is named by a hash of the Italian sentence**, so adding a new interface language needs no new audio.
- Size: 150 lessons, 1,514 exercises, 1,412 words, 3,494 MP3s (about 45 MB), made with Edge TTS. Whether Microsoft allows redistributing these voices is unverified.

**Clever.**
- `interference.js` tags each false friend with the interface languages it misleads, e.g. `{it: "il divano", for: ["pl"]}`.
- A script checks that the TTS respects the stress marks that separate minimal pairs.

**The Italian teacher's spot check.**
- **Good:** the *piacere* note ("the thing comes first, you second"), and the *sono bene* trap for English speakers.
- **Bad: wrong forms accepted.** "un acqua" and "ce" for *c'è* are on the accepted lists.
- **Bad: calques.** "Sono dalla Polonia" reads as a word-for-word copy of the Polish phrasing.
- **Small slips:** "gia" without the accent.
- **Misleading:** the A1 explanation of irregular -ere verbs.
- **Swedish traps to cover instead:**
  - *essere* in compound tenses (Swedish always uses *ha*);
  - the article before the noun (Swedish uses a suffix);
  - *lo/gli*.
- **Swedish advantage:** Swedes already know long consonants (*vit/vitt*), which maps onto *fato/fatto*.

## 2. Anki-Android (AnkiDroid) (NEW)

**What it is.** The official Android Anki client. Very active: 12.4k stars, release 2.25 in Sep 2026. Written in Kotlin on top of Anki's Rust backend.

**FSRS.**
- FSRS-5 since 2.20.
- Desired retention (default 90%), **parameters fitted to your own review history**, a simulator, "Easy days", historical retention.

**Card templates.**
- `{{Front}}` / `{{FrontSide}}` / `{{hint:F}}` and conditional sections.
- **Typed answers `{{type:F}}`** with good/bad/missing styling, and modifiers that ignore accents and case.
- **Cloze `{{cloze:Text}}`** and typed cloze.
- **TTS per field with speed control**, e.g. `{{tts it_IT speed=0.8:F}}`.
- Image occlusion.

**Deck options.**
- Presets.
- **Daily limits for new cards and reviews, with a "today only" override.**
- Learning and relearning steps.
- **Leech handling** for cards that keep failing.
- Burying of sibling cards.
- Auto-advance (which counts as "Again").
- Learn-ahead limit of 20 minutes.
- **4 a.m. day start**, the same as Zmaj.

**Statistics.** True retention, and an estimate of total knowledge.

**Accessibility.**
- Card and image zoom, **answer-button size**, font scale.
- A long-press minimum, the double-tap timeout, **"remove animations"**.

**Gestures.** Swipes in 4 directions, double tap and 4 tap zones, **each mappable to any action** (answer 1–4, undo, bury, flag, replay audio).

**Other.**
- **Undo after answering.**
- A record-and-play-back pronunciation toolbar.
- A whiteboard.
- Automatic backups every 5 hours or more, keeping the last 8.

**i18n.**
- Translated in Crowdin and Pontoon; about 82 language folders today.
- Strings are split into numbered files.
- Placeholders such as `%1$d` must survive translation, and plurals follow the CLDR rules.
- **A parallel test build lets translators see their work in the app.**

## 3. Marko (NEW): not a language app

- An HTML-based UI framework from eBay, now under the OpenJS Foundation. MIT, very active (Marko 6).
- Strengths: server streaming, "resumability" and sending zero JavaScript for static parts. These don't matter for an offline PWA whose state lives on the phone.
- **Developer's recommendation: stay with React.** Reasons:
  - React has far more examples online;
  - our i18n and test tools are built for React;
  - Marko 6 is new.
  - Switching now costs M, later L.

## 4. Zmaj: what the first digest missed

**Interface language vs target language: the closest match to our UL + TL model.**
- 488 interface keys × 8 languages.
- Course meanings are written in German and then translated.
- **The target language is never translated, and a test enforces it.**
- **Tests check that placeholders and HTML survive in every language.**
- The interface language defaults to the browser's, can be switched in the app, and **progress is kept when switching**.
- Fallback chain: the user's language → English → German.
- Only the German translations were reviewed by native speakers.

**Exercises.**
- **Word tiles:** build a sentence from tiles; several word orders are accepted.
- Typed answers:
  - **"Almost right!" for a one-keystroke error, with no penalty;**
  - missing diacritics count as correct.
- Multiple choice: wrong options avoid near-synonyms of the answer.
- Speaking: 15 seconds per attempt.
- **A placement test**, and a skip-ahead test (12 of 15 correct).
- Learners can star items.

**Onboarding.** An **account is offered after the first lesson**, with a "keep learning for now" option. A hidden developer section opens after 7 taps on the version line, and `?alle=1` unlocks all levels for testing.

**Accessibility.**
- axe-core in the tests.
- **Respects the phone's "reduce motion" setting.**
- Full sentences for screen readers.
- The tab bar adapts at 320 px and with large system fonts.
- No stuck hover highlight on touch screens.

**Process.**
- **`AGENTS.md`**:
  - word IDs are user data;
  - **native-speaker corrections in their own file always win**;
  - the app makes no network calls at runtime;
  - patch scripts run as a dry run by default.
- **"Done" means** pytest, the linter, the license check (reuse) and the export check all pass.
- 20 browser tests in all 8 languages.
- Malicious-backup import test.
- Security checks: gitleaks, CodeQL and Scorecard.
- **An issue template for language corrections.**

## 5. HSK Nest: what the first digest missed

**Glossary.**
- **Review** changes the schedule; **Practice** is logged but doesn't.
- **"Rotation"** picks the next practice mode, so a session feels planned rather than like a menu.

**Settings.**
- Daily new words, **desired retention**, interval and lapse modifiers.
- **"Mastered after N days"**, ±5% "fuzz" on intervals.
- **An ASSUMED state ("I already know this word")**.
- **Sessions can be sized in minutes (`?minutes=M`)**, the same idea as our 8-minute builder.

**Data model.**
- Daily caps are global, so the budget can't be spent twice.
- **A word met in a story never creates a duplicate card.**
- **After 3 lookups of a word, the app asks "add to deck?"**

**Content.**
- Stories are written in markdown and converted offline into tokens, with pinyin, level and dictionary meanings. The principle: the reader "does lookup, never synthesis".
- **Azure TTS gives word-level timing for karaoke-style highlighting.**
- Users can import their own texts.

**Tests.**
- Vitest plus **property-based tests (fast-check)**, where the tool generates random inputs.
- A `doctor` script.

**Business.** A guest mode, CSV export, €99 per year.

## Developer's quick takes
- Copy **Zmaj's "TL is never translated" test and its placeholder test**: S, v1.
- Copy **property-based tests for answer checking**: S, v1.
- Make **gesture-to-grade mapping and "remove animations"** cheap now: S.
- An **Anki export with typed-answer templates**: M, v2.
