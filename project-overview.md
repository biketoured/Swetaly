# Hippolangus — project overview

A language-learning app for the phone, built for learning, not for distraction.
First language pair: **Swedish → Italian** (a Swedish speaker learning Italian).

Status (2026-12-06): **content phase.** The design is decided; no app code yet. Built: the content format and checker, the review pages, the 100-lesson curriculum (`docs/curriculum.md`) and the lesson-writing loop (`docs/lesson-workflow.md`). Lesson 1 is being written (`content/drafts/L001.md`).

Tags used below:
- **[decided]**: agreed with Edvard.
- **[proposed]**: Claude's suggestion, not yet agreed.
- **[open]**: needs a decision.

---

## 1. Purpose and principles

- **[decided, USP]** Content made for Swedish speakers: shared Latin roots (fönster/finestra), false friends, grammar compared with Swedish. The big apps explain through English.
- **[decided]** No hostage-taking and no guilt: export, reviews and accessibility stay free; stories are never locked; no "you'll forget X" messages.
- **[decided]** Straight to the point. No side quests, no flashy graphics. Motivation should come from noticing real progress, not from artificial rewards. Some motivating elements are allowed; their design comes later.
- **[decided]** Content in the spirit of Anki (dense, efficient) and of *Frantastique* (story-driven lessons). This is inspiration only: the app gets its own design.
  - Name check: the app is **Frantastique**, made by Gymglish and also sold as "Learn French with Le Monde".
  - What reviewers praise: each lesson is built around a short, humorous story that shows the culture behind the language, and the vocabulary is practical.
  - What reviewers criticise: weak for absolute beginners, weak writing and speaking practice, and a high price. Our app can do better on all three.
- **[decided]** Cultural immersion: quotes and excerpts from well-known films, TV, songs and literature in the target language.
- **[decided]** More grammar than typical apps, taught through patterns (see section 4).
- **[decided]** "Peculiarities": short, interesting facts such as etymology and word-building patterns.
- **[decided]** Minimal visuals: black-and-white icons, pictures for stories, a sleek colour theme.
- **[decided 2026-12-05]** Lessons take about 8 minutes. Each lesson has two very short stories or one medium story, with activities around them.
  - Each activity has an ET (expected time), and the session builder fills about 8 minutes using ET.
  - Every lesson mixes lesson-specific content with FSRS-due, repetition and random elements.
  - There is one section, and feedback comes immediately. A Frantastique-like feed (lesson / AI speaking / feedback) is a possible later change.
- **[decided]** Paywall much later, and generous. The code should allow adding one without a rewrite.

## 2. Scope of v1

- **[decided]** User: Edvard only.
- **[decided]** About 50 lessons at A1 level.
- **[decided]** One language pair, but no Swedish/Italian assumptions hard-coded in the code. Adding a pair later should mean adding content, not rewriting code.
- **[decided]** Testable on the computer as if it were a phone app.
- **[decided]** Long-term goal: a focused learner who answers mostly right reaches A2 in about 100 lessons. This is not a guarantee, because the rubber band lengthens the path when answers are wrong.

## 3. The learner's journey (flow)

```
Open app
  └─► Today screen
        - today's session (≈8 min), progress toward the next level,
          mode switch: Focus / Chill
        └─► Session builder (section 6) picks the session's contents:
              new material + reviews of due and weak items
              └─► Exercise loop (one item at a time)
                    show exercise → user answers → tolerant check
                    → immediate feedback (correct form, short explanation,
                      sometimes a peculiarity)
                    → learner model updated (section 5)
                    → wrong items are re-queued in the same session
                    └─► (repeat until the session is done)
              └─► Session summary
                    what was learned, what to review,
                    progress toward the level criteria (section 7)
  └─► Next day: due reviews + the next step on the path
```

**Lesson anatomy [decided 2026-12-05].**
- Each lesson has a theme.
- It contains 1–2 short story chapters, each followed by exercises (grammar, speaking, writing, multiple choice, listening). These are checked automatically.
- Then a vocabulary round: hidden translation → Reveal → self-rating → FSRS. Self-rating is used only for vocabulary, and the same words are also checked automatically in the exercises (decided 2026-12-05).
- **It ends with a "dessert" (decided 2026-12-05),** as in Frantastique: for now a fun fact or a quote. Short film or song clips are a long-term idea, because the rights are hard to get.

Details are in `docs/architecture.md` §4.

**Path structure.** **[decided]** A fixed path at first. Once the basics are known, the user chooses freely among a set of lessons.

## 4. Content building blocks

| Block | What it is | Example |
|---|---|---|
| Vocabulary item | Word or phrase, translation, audio (TTS), optional picture, tags | *parlare* — tala |
| Grammar concept | A rule or pattern, with linked exercises | -are verbs, present tense |
| Verb trio | Three verbs shown side by side (section 4.1) | parlare / abitare / lavorare |
| Story chapter | Short illustrated story in the target language, with questions, in the spirit of *Fantastique* | a chapter of a recurring story |
| Cultural excerpt | Quote from a film, show, song or book, with source | supplied by Edvard |
| Peculiarity | A short "nice to know" linked to a word or concept | etymology, word-building |

### 4.1 Verb trio exercise **[decided idea; details open]**
- **Easy levels:** three verbs that conjugate the same way, including spelling (parlare, abitare, lavorare). Two are shown fully conjugated; the user conjugates the third by analogy.
  - **Rule (decided 2026-12-05):** an easy trio only uses verbs whose forms truly follow the same pattern. Verbs with spelling changes, e.g. -care/-gare (*comunicare → comunichi*) or -gnare (*sognare → sogniamo*), never appear in a same-pattern trio. The c/g spelling rules are taught in their own grammar notes.
  - The grid covers all six persons, including formal *Lei*, and each cell is marked right or wrong on its own (panel G8).
- **Harder levels:** three verbs that conjugate differently (parlare, aprire, correre). The user has to spot which pattern applies.
- Edvard will specify how the exercise adapts to the user's level.

### 4.2 Peculiarities **[decided idea]**

Shown as a **fun-fact box inside lessons**. Etymology is a fun extra, not a main feature (decided 2026-12-05).
- Etymology of words.
- Word-building patterns. Edvard's example is Swedish *jätte-* as an intensifier (jättestor, jätterolig). The Italian counterparts for this language pair are *-issimo* (bellissimo) and the prefix *stra-* (strapieno).

### 4.3 Content provenance **[proposed]**
Every excerpt and quote records its source. Short quotes are fine for personal use, but before any public launch they need a copyright review.

## 5. Exercises by skill

| Skill | v1 approach | Status |
|---|---|---|
| Reading | Stories, sentence translation, multiple choice | decided |
| Writing | Type the answer, checked with tolerant matching (accents and small typos accepted but flagged) | decided |
| Listening | Computer-generated speech (TTS); type or pick what was heard | decided |
| Speaking | Say it aloud, then compare with the TTS reference | decided |

**[decided]** Edvard has an Android phone. Use real speech recognition if it works for Italian (Swedish is a bonus).

**Checked 2026-12-05:**
- The browser's speech recognition (Web Speech API) is listed as *partial support* on Chrome for Android (caniuse).
- No source gives an official language list. Available languages depend on the phone's recognition service.
- An unsupported language fails with a `language-not-supported` error, so the app can detect it and fall back to "say it aloud, then compare".
- **Italian support must be tested on Edvard's phone.**
- Privacy: unless on-device mode is used, Chrome sends the audio to Google's servers.

## 6. The learner model and session builder

### 6.1 Memory model per item **[decided]**
- **FSRS**, the scheduling algorithm Anki uses, decides when each **word** comes back. Words are the top priority.
- Grammar concepts also use FSRS where that makes sense.

### 6.2 Weakness tracking **[proposed]**
A layer on top of FSRS that tracks weakness per grammar concept and per skill. When the user gets one -are verb wrong, other -are verbs and related concepts come back sooner.

### 6.3 The "rubber band" **[decided idea]**
- By default lessons are brief and *sample* the material, with little repetition of items the user gets right.
- Wrong answers make the item and related grammar come back more often. The path gets longer and daily sessions get more questions.
- A user who is always right moves fast.
- **[decided 2026-12-05]** Default mix: about 70% new material and 30% review. Users who get more wrong get more review.

### 6.4 Focus mode and Chill mode **[decided idea; weighting open]**
- **Focus:** the user commits to full concentration. Answers count *more*: rights speed progress up, wrongs slow it down more than usual.
- **Chill:** for tired or hurried days. Answers count *less* in both directions.
- Reason: answers given with full concentration measure true knowledge better, so they get more weight. Statistically, this weights each observation by how reliable it is.
- **[proposed]** Wrong items are still scheduled for review in Chill mode, so a mistake never goes unrepeated. What Chill reduces is the weight of answers toward mastery and level criteria.

### 6.0 v1 engine **[decided 2026-12-05]**
- Plain FSRS, plus re-queuing wrong answers within the session, plus a local log of every event (answers with time and mode, app opened, session abandoned).
- Sections 6.2, 6.4 and 6.5 and the level criteria in 7 are **long-term**. They will be tuned on the logged data later.
- The Focus/Chill switch may exist in v1, but it is only logged, not weighted.
- **The 10-second penalty is dropped.**

### 6.5 Answer strength **[LONG-TERM; the 10-second rule is dropped]**

Each answer gets a strength, which says how much it counts as evidence of knowledge. Modifiers:
- Chill mode: reduces strength. Focus mode: increases it.
- More than 10 seconds on a multiple-choice or grammar question: reduces strength.
- "I don't know" button: strength 0. *(To confirm: is it a failed answer, or an answer with no evidence either way?)*

**[proposed]** Map onto FSRS's four ratings: fast correct = Good, slow correct = Hard, wrong or "I don't know" = Again. FSRS itself has no weighting, so the Focus/Chill weights live in our own layer, on top of FSRS.

### 6.6 Old words woven into new exercises **[decided idea]**

FSRS should bring back old words now and then, preferably *inside* other questions (for example, a known word used in a new grammar sentence) rather than as separate flashcards. Such appearances count as light reviews.

## 7. Level progression (A1 → A2)

**[decided]** Reaching the next level requires meeting about 5–6 criteria. **[proposed]** criteria:

1. **Vocabulary:** every word on the level's list is mastered (rule in section 7.1).
2. **Grammar:** every grammar concept on the level's list is passed.
3. **Reading:** comprehension score ≥ X% on the level's story chapters.
4. **Listening:** ≥ X% correct over the last N listening exercises.
5. **Writing:** ≥ X% correct over the last N typed answers.
6. **Speaking:** N say-aloud exercises done.

### 7.1 Mastery rule **[decided 2026-12-05; replaces "two correct answers on separate days"]**
A word counts as known when its FSRS memory stability is above a threshold. That gives one definition of "known". FSRS already discounts knowledge over time, so a break leads to slightly more repetition without any separate penalty. The threshold is to be set.

### 7.2 Size of the word list **[decided ≈500 for A1; superseded 2026-12-06]**

> **Superseded 2026-12-06:** the course is now 100 lessons (70 core + 30 filler) aiming at A1, with ≤ 10 new drilled words per core lesson and ≤ 3 per filler: a budget of **784 drilled words**, at the floor of A1 in the research (see `docs/curriculum.md` and `proposals/word-lists.md`). The text below is the original 2026-12-05 decision.

Sources checked 2026-12-05:
- Popular guides (italki, practicetestgeeks, unanswered.io) cluster around **A1 ≈ 500–700** and **A2 ≈ 1,000–1,500** words.
- The older Council of Europe "Waystage" (A2) materials have word lists of about 1,000 words.
- Research-based vocabulary tests (Milton) give higher figures: A1 < 1,500 and A2 ≈ 1,500–2,500. These measure recognition, though, not active use.
- Choice: about 500 words for A1, and about 1,000 more for A2.

## 8. Content pipeline: making content cheap to produce **[decided and built 2026-12-06]**

This matters most for the project: once the code exists, content is the bottleneck.

**Built 2026-12-06:** content as YAML in `content/` (format: `content/README.md`); the checker `npm run check:content` (unknown or untaught words, word budget, repetitions, story length, curriculum order); review pages `npm run pages`; the curriculum `content/curriculum.yaml`; and the lesson loop (Claude's idea → Edvard's wishes → draft + checker + 7 reviewers → questions → refined draft → feedback), run with `/lesson-loop`. The original proposal:

- Content lives in plain text files (one file per lesson, story chapter or word list) in a `content/` folder, separate from the code.
- A validation script checks the files (missing translations, unknown grammar tags, broken references) before the app loads them.
- Workflow: Edvard provides excerpts and ideas → AI drafts lessons in the file format → Edvard reviews and edits → validation → the app.

## 9. Technical architecture **[open]**

- **[decided 2026-12-05] PWA.** Node.js is installed. The technical design is in `docs/architecture.md`; the code lives in a private GitHub repository.
- Background to the PWA choice: a web app installable on the phone (PWA) or a cross-platform app (Expo / React Native). Reasons for PWA (checked 2026-12-05):
  - Speech recognition in Expo needs a native add-on (`expo-speech-recognition`) that does not run in the quick-test app Expo Go. It requires a custom "development build", which means installing Android Studio or using Expo's cloud build service.
  - A PWA gets speech recognition free from Chrome.
  - (At decision time) Both routes needed Node.js, which was then installed on 2026-12-05.
  - Testing on the phone: the microphone requires HTTPS or `localhost`. Either connect the phone by USB and use Chrome port forwarding, or host the app on a free static host (needs Edvard's OK, since that publishes it).
- **[decided]** Progress is stored on the device first. **[proposed]** The data model is designed so that accounts, sync and a paywall can be added later.
- **[decided 2026-12-05]** Version control: git, pushed by Edvard to the private GitHub repo `biketoured/Swetaly`.

## 10. Later (not v1)

- Paywall (generous free tier)
- Accounts and sync across devices
- More language pairs
- Competitive elements (not yet decided)
- Proper speech grading
- Scripted dialogues where you play a story character (panel Q14)
- Film or song clips as the lesson "dessert", if the rights can be cleared
- Own visual style beyond the basic icons
- Possible public launch in the app stores
