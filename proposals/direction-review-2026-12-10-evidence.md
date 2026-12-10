# Direction review 2026-12-10: evidence

> **Status:** facts for the panel and for Edvard. Nothing here is decided, and no code or content was changed.
> **Edvard's questions:** is our direction right for a free app? What is our USP and niche? How do we become more immersive, and smarter at grammar, structure, vocabulary and adapting to the learner's level? What can we borrow (no AI-conversation apps)?
> **The GitHub repo he meant:** Imaginative-Prompting/lexicommons (link received 23:32). Reviewed in §7.

## 1. The market: our USP sentence is no longer true
Our plan says "The big apps explain through English" (`project-overview.md` §1; long memory 2026-12-05, "cannot copy this cheaply", panel vote 9/9).

- **Duolingo teaches Italian from Swedish, up to B2.** 1,030 units, 8,508 lessons, 1,103 stories (that column may include other activities), course updated 2026-03, **132,921 learners**. Italian from English has 1,030 units too. Source: duolingodata.com and its data file (unofficial tracker; not checked inside the app).
- **Loecsen** has an Italian course in Swedish, basics free (loecsen.com/sv).
- Not verified: Babbel, Mondly, Memrise (pages failed or were unclear).
- **Assumption, not verified:** Duolingo reuses one course for all languages, so it probably has no Swedish–Italian contrast notes. Needs 30 minutes in the app to check.

So "in Swedish" is not a USP. What may remain: Swedish–Italian *contrast*, one connected cast and story, calm and no hostage-taking, deeper grammar, human editing.

## 2. Our engine: measured
Simulated learner run on the app's real engine code (`replay`, `dojoQueue`, `lessonReviews`). 10 written lessons plus 61 invented ones with the same average exercise pattern. Recall follows FSRS's own forecast; a first production attempt succeeds 60%. Perfect attendance, so these are **optimistic** numbers.

| Scenario | Words taught | känt | **bemästrat** |
|---|---|---|---|
| 10 written lessons, dojo every day, day 60 | 93 | 86 | **2** |
| Same, plus a production dojo once a word is känt | 93 | 85 | **65** |
| 71 lessons, no dojo, day 71 | 703 | 91 | **8** |
| 71 lessons, dojo every day, day 131 | 703 | 654 | **40** |
| Same, plus a production dojo once a word is känt | 703 | 651 | **~583** |
| Same, plus a production dojo from recognition stability 7 days | 703 | 651 | **~604** |

The first four rows and row 2 average 5 runs; the last two average 2 runs. Price of the production dojo: about 28 extra production cards a day, on top of about 29 recognition cards.

Why it fails today:
- Production reviews happen only inside a **new** lesson, at most 5 per lesson, shared with recognition (`app/src/engine/queues.ts`, `lessonReviews`; replays give none). When the lessons run out, production practice stops.
- Only **32 of the 93** taught words are used in a production exercise in their own lesson.
- "I recognise it but can't produce it" is the complaint we set out to fix (long memory 2026-12-05, two memories per word).

## 3. Grammar and level adaptation: not there yet
- **A grammar mistake never comes back after the lesson.** The log records it, but no queue reads it (postponed to the grammar dojo, Edvard 2026-12-10). **87 of 87** checked exercises have no grammar tag.
- **Grammar slips are booked as vocabulary slips, inconsistently.** Choosing *parli* for *parlo* in L014-e01 marks the word *parlare* "Igen". Typing *parli* in a translation marks it "Bra", because any form of the word counts (`grade.ts`, `containsForm`).
- **Guessing counts as knowing.** 90 of 185 automatic word grades come from multiple choice, almost all with 3 options; a lucky guess gives "Bra".
- **Every learner gets the same lesson.** Adaptation = FSRS on words + the 60% gate. The rubber band, weakness layer and skip tests are all postponed.

## 4. Immersion: measured
- The 10 lessons hold **970 Italian words** in stories against **2,407 Swedish words** of narration (2.5 to 1), translations not counted. L006: 96 vs 412.
- Swedish narration is decided until L030 (Edvard 2026-12-09).
- Words return by chance: 48 words are on the checker's "owed" list.
- Finished stories are never reused as practice. No listening-first step, no pictures.

## 5. Apps and repos looked at (no AI-conversation apps)
| What | Free? | Worth borrowing |
|---|---|---|
| **Lingua** (github davidwin44/lingua), Italian first; the closest twin. 0 stars, 2 days of commits, licence unclear: ideas only | yes | Wrong grammar answer → **hint, narrower hint, then the answer**; **mixed practice only for confusable grammar**; known-word % per text |
| **Italian Learning Lab** (kmohanta/italian). 0 stars, licence unclear | yes | Tap a verb → person, tense, link to the lesson that teaches it; each rule labelled *rule / tendency / exception* |
| **Language Live** (HMUI-Tech). 0 stars, no licence | yes | Little: coins, shops, clubs |
| **KwizIQ** (French, Spanish) | partly | **Grammar map** with confidence per point; short quizzes pick the weakest points and bring old ones back |
| **Bunpro** (Japanese) | trial | **Ghost reviews**: a missed sentence returns until right several times. Users complain of burden and of the *same* sentence repeating |
| **jpdb** (Japanese) | yes | Example sentences where **only one word is unknown**; % of a text you know |
| **Satori Reader** (Japanese) | some episodes | The text **adapts to what you know**; cards keep the sentence and audio they came from |
| **UR/SVT Språkplay** (Swedish; SVT's is closed) | yes | Subtitle words coloured by *should know / learn now / later* |
| **Nicos Weg** (Deutsche Welle, German A1–B1) | yes | One continuous hero story as the whole course (read through reviews only; the site refused access) |
| **WonderLang**, **StoryTime** | first part | The learner's **choices** change the story |
| **Clozemaster** | yes | Gap sentences by word frequency |
| **LinguaCafe**, **Lute** | yes, self-hosted | Reading tools; not beginner courses |
| **Language Transfer** (Italian audio) | yes | The learner builds sentences from what their own language already gives them |

Earlier repos (details in `repo-review-*.md`): worth a second look are HSK Nest's "% of this story you know", impara-italiano's 10-minute session built from past mistakes + weakest topic, and its minimal-pair listening.

## 6. Method and limits
- Vendor claims and web summaries are marked as such. Effect sizes quoted in Lingua's README were not checked.
- The simulation tests our *rules*, not real people.
- Script kept outside the repo, copy in `.scratch/engine-sim/` (git-ignored).

## 7. Lexicommons (github.com/Imaginative-Prompting/lexicommons, read 2026-12-10)
Read: README, licences, the scheduler, error attribution, woven reading, streak, the Italian course data and parts of planning, placement and lessons. Not run, and the YouTube video was not found.

- **Licence:** code AGPL-3.0; lessons, grammar and pictures CC BY-SA 4.0.
- **Language:** every course is explained in English except English's own (`learning.js`, `fromFor`).

| | Lexicommons Italian | Hippolangus now |
|---|---|---|
| Lessons | 200 | 10 written (71 core + 29 fillers planned) |
| Words | 599 | 93 (703 planned in the core) |
| New words per lesson | about 3 (599 / 200) | 9 |
| Italian sentences | 1,904 | 251 story lines |
| Sentences tagged with grammar points | 1,900 (52 points) | 0 |
| A new word's sentences in its own lesson, median | 3 | 2, plus 1.5 exercises on average |
| Words never used again in a later lesson | 23% (112 of 479, lessons 1–160) | 15% (12 of 79, L001–L012) |

- **Weak spot in ours:** 17 of 93 new words have no linked exercise in their own lesson.
- **Word reuse:** ours holds up, although 9 of our 12 unused words come from L011–L012 and have had little time to return. Lexicommons also mixes old words in its separate practice, which this does not count.
- **Grammar scheduling:** `public/js/study/scheduler.js`, comments dated 6–7 Nov 2026. Pooling, 85% / 70%, at least 15 answers on 5 days before "Strong", and 6 misses in the last 10 brings the point back at once. Tuned on a simulated learner, not real people.
- **Mixed-language reading, research:** a 2007 study found it as good as drill for vocabulary, and better liked. No study on grammar was found; an Open University page says it makes grammar slow (web search summaries, originals not read).
- **iPhone silent mode:** a comment in their `plan.js` (8 Nov 2026), plus user reports on Apple's forum. Not tested.
- **Script-taggable lines (2026-12-10):** of 251 story lines, 94 hold a dictionary verb, 67 an article, 137 at least one of verb, article or *non*. Text search, so approximate. Script: `.scratch/lexi/tags.mjs`.
- **Also checked:** Onda Sfasata (Italian, word list chosen by which words could be cut out of old recordings): nothing to borrow.

## 8. Saga Baldoria, Tá Falado, Harry (2026-12-10)
- **Saga Baldoria** (gymglish.com, English and Swedish pages, /en/method; vendor claims). Level: the FAQ says A2/B1–C2, but the same page also says "Nybörjare till expert". Price: from €14 a month, 7-day trial. A lesson: story, exercises, then a film, series or song excerpt, then the day's score with explanations; 10–15 minutes. A character then talks you through your mistakes. Review: "different time intervals for reviewing specific points", no method named.
  - Story, per an older review at italiano-bello.com (written in cooperation with Gymglish): Anna Baldoria inherits her grandmother Betty's hotel in Rome. The same review says explanations are entirely in Italian and that it doesn't suit complete beginners.
  - Complaints in its comments, one person each: no visible system; lessons ran out after about a year. Not verified: whether corrections exist in Swedish.
- **Tá Falado** (coerll.utexas.edu, archived 2 March 2026): 24 pronunciation + 20 grammar podcasts; the two checked run 11–12 minutes. Transcript of grammar lesson 1 read in full.
- **Harry** (Deutsche Welle): from search summaries only; DW's site refused the reader.
