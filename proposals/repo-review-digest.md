# Inspiration repos: factual digest (2026-12-05)

Edvard found three open-source language apps. The developer agent read them through the web (nothing cloned or run).
- Screenshots were downloaded to a temporary local folder for the review. They are not kept in the repo.
- Repos:
  - https://github.com/subconcept-labs/ulangi
  - https://github.com/zmaj-lernapp/zmaj
  - https://github.com/s-mberli/hsknest

**License bottom line: no code can be reused.** All three are GPL-3.0 or AGPL-3.0, which can't go into a closed or paid app. Only ideas and some *data* are usable:
- Tatoeba sentences are CC BY 2.0 FR: commercial use allowed, attribution required.
- Zmaj's content is CC BY-SA 4.0: commercial use allowed with attribution, but anything adapted from it must carry the same license.

---

## 1. Ulangi: dead (archived 2023)
- A flashcard app where you make your own cards, for any language pair. React Native.
- **Scheduling:** each word has a level, and the interval doubles per level. A poor answer divides the level by 4.
- **Separate memory state for writing vs recognising a word.**
- **Bulk entry:** extra fields written in brackets (`[ipa: …]`), so content can be typed into a spreadsheet.
- **Monetisation:** ads + in-app purchases + cloud sync.
- **No UI screenshots survive.** The site is parked.

## 2. Zmaj: active, Bosnian course
- About 4,800 words, 298 levels, 26 grammar lessons and **32 stories with tappable words**.
- Interface in 8 languages, including Swedish.
- **Content:**
  - lives in Python files;
  - **one build function produces the app data, the open dataset and the demo**, and CI checks they agree;
  - 2,431 Azure TTS audio files.
- **Scheduling:** Leitner boxes with intervals of 1/3/7/14/30/90/180 days.
  - Due words take at most 3 slots per lesson.
  - The review tab is capped at 30 per day.
  - **The day starts at 4 a.m.**
- **Exercises:** recognise, multiple choice both ways, type, cloze, listen, speak (device speech recognition), grammar multiple choice.
- **A level test after each level** (10 questions, 8 to pass). Export to Anki/CSV.
- **UX:** dragon mascot, streak flame with streak freeze, hearts and lives, coins, "daily tasks" (do 40 tasks, a lesson with no mistakes, study 20 minutes), ads plus a subscription. Dark purple theme. **The learning path is grouped in themed sections** ("Basics & everyday life", "Things you can touch"), each level with a topic and description.
- **Their own warning:** a word's ID is built from its meaning, so editing the meaning resets progress for everyone.

## 3. HSK Nest: active but tiny, Mandarin
- Next.js server app. Self-hostable, or €10/month hosted.
- **Scheduling:**
  - **Three schedulers behind one interface:** FSRS-5 (default, target retention 0.90), SM-2 and Leitner.
  - The FSRS is hand-written, with admitted simplifications.
  - An **append-only ReviewLog**, and card state that survives switching scheduler.
- **Exercises:**
  - a swipe deck with **self-grading (Forgot / Hard / Knew / Easy)**, with an example sentence on the back;
  - "Word Ninja", an arcade game;
  - a **reading mode**: graded stories, karaoke-style highlighting, tap dictionary.
- **"% of this story you already know"** recommends stories in the 90–98% band.
- **Tap lookups are logged as "encounters", not reviews**, so passive exposure doesn't inflate the recall rate.
- **"More ways to practice: pressure-free games with words you've already learned — they never change your review schedule."**
- **UX:**
  - a warm off-white, paper-like theme with a single red accent;
  - the Today screen has a ring showing "28 cards (18 review · 10 new)", "10 new words/day · 475 more waiting · adjust", and a 7-day upcoming-schedule chart;
  - a small streak counter in the corner.

---

## Images (paths relative to the repo-images folder)

| File | What it shows |
|---|---|
| `zmaj/screenshots-en.png` | 5 dark screens: home with streak/mascot/daily tasks; learning path with themed levels; new-word card; multiple-choice question; **story with a tapped word and its translation popup** |
| `zmaj/social-preview.jpg` | marketing image with the mascot |
| `zmaj/*.webp` | icons: streak flame, learning path, stories, review, sparks |
| `hsknest/dashboard.png` | "Today" screen: ring of cards due, new/review split, pressure-free practice games, upcoming schedule |
| `hsknest/study.png` | self-graded flashcard: word, pinyin, audio, meaning, example sentence; buttons Forgot/Hard/Knew/Easy |
| `hsknest/words.png` | word list with memory strength |
| `hsknest/lists.png` | HSK word lists (wide desktop view) |
| `ulangi/logo.svg` | logo only |

## Developer's verdict

**Ideas to borrow:**
1. One build function plus a CI consistency check for content.
2. Permanent IDs that are never built from the text. Zmaj's warning confirms this.
3. A 4 a.m. day boundary.
4. Cap due reviews per lesson (Zmaj: 3 slots) plus a daily cap.
5. `exposure` and `lookup` events kept separate from `answer`. A woven-in old word gets no FSRS rating.
6. A test that imports malicious or corrupted backup files.
7. A 90–98% "known words" band for recommending stories.

**Open question for Edvard:** one FSRS state per word, or one per direction (recognise vs produce)? The developer recommends one per direction.

**Avoid:**
- HSK Nest's hand-written FSRS (use ts-fsrs).
- Ulangi's doubling scheduler.
- Zmaj's lives, coins, streak flame, mascot and mandatory account.
- Server-only stacks.
