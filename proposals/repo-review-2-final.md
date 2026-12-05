# Inspiration repos, round 2: what the panel proposes (2026-12-05)

> **Status: decided by Edvard 2026-12-05.**
> - G1–G21 are all approved. G18 is adjusted: no dialogue, and the lesson ends with a dessert.
> - Q6–Q16 are decided; see `memory/long-memory.md` and `docs/architecture.md`.
> - Q10 led to `your-words-design.md`.

- **Sources:** impara-italiano, Anki-Android, HSK Nest and Zmaj (second look), and Marko. The facts are in `repo-review-2-digest.md`.
- **Who answered:** all 21 panel members. The 11 personas are AI role-play, so their views are a range of opinion, not user data.
- **How to use this file:** mark each line **Y** (approve), **N** (deny) or **?** (discuss).
- **Not repeated here:** anything already approved or listed in `repo-review-final.md` (R1–R11, Q1–Q5).
- **Who said what:** DEV developer, PM product manager, MKT market analyst, RET retention, ITA Italian teacher, SLA language-learning researcher, STO story editor, UX UX/accessibility, LEG legal/privacy, DA devil's advocate. Personas are named.

---

## 0. Three strategic challenges (read these first)

1. **impara-italiano is a free competitor that covers most of our feature list** (DA, PM). It is MIT-licensed, A1–C2, with 150 lessons and 1,514 exercises, but **no Swedish** and only about 12 reading texts.
   - MKT: it has 5 GitHub stars, so almost no reach. What it shows is that one person with AI help can now produce a lot of content cheaply. Checked quality, Swedish and stories are still scarce.
   - The proposed test is in Q15.
2. **Writing all content in English as well as Swedish in v1** (DA, PM, DEV, MKT, and partly STO). The objection is to doubling the content, not to the translation-ready code. See Q6.
3. **Scope creep** (DA, PM). Many small "S" items add up to a large total. Both ask for a written v1 list where anything new must push something else out. See Q16.

## 1. Borrow in v1: broad agreement

| ID | What | From | Who supports it | Effort |
|---|---|---|---|---|
| G1 | **Undo the last answer.** <br>• An `undo` event cancels the previous answer; nothing is deleted. <br>• FSRS state is recomputed from the log. <br>• Limited to the last answer in the current session, and every undo is logged. | AnkiDroid | DEV, RET, MKT, Peter, Amira, Oskar, Bengt, Jonas | S |
| G2 | **A guard on "almost right".** <br>• A one-keystroke typo, including two swapped letters, gets "almost right" and no penalty. <br>• Not when the typo makes another valid word or form: *parlo/parla*, *gatto/gatti*, *anno/ano*. That counts as wrong, with feedback on the form. <br>• Single vs double consonant (*fato/fatto*, *caro/carro*) becomes a protected pair, handled like the meaning-changing accents: rated Hard and flagged. | Zmaj | RET, SLA, ITA, Johan, Linnea, Oskar, Elias. Marco was worried that impara accepts "un acqua" | S (needs a list of word forms) |
| G3 | **Contrast and trap notes are written separately for each UL, never translated.** <br>• Each note has its own ID and a tag such as `misleads: [sv]`. <br>• Glosses and instructions are still needed in every UL. <br>• Nothing is ever matched by position in a list (impara's weak spot). <br>• English-UL users get English traps (*sono bene*, *parenti* ≠ parents, *libreria* ≠ library) plus the traps shared by Swedish and English (*ho 20 anni*, *essere* in compound tenses). | impara | DEV, PM, MKT, ITA, STO | S for the schema, M for the content |
| G4 | **Story glosses come from the word list.** <br>• Each word in a story stores only a word-list ID and a short note on its form. <br>• The meaning is written once per UL in the word list, not once per story. <br>• A story word with no link stops the build. | HSK Nest | STO, DEV | S–M |
| G5 | **Native-speaker corrections live in their own file and always win.** <br>• Kept in `content/corrections/`, keyed by item ID, with the reviewer, the date and the region. <br>• Applied last, so an AI redraft can never overwrite them. <br>• Each UL text stores a fingerprint of the Italian it was translated from. When the Italian changes, the translation is flagged as out of date. | Zmaj | ITA, STO, DEV | S |
| G6 | **Read-along, sentence by sentence.** <br>• Text-to-speech reads one sentence at a time and highlights it. <br>• Then an optional "say it along" step, never scored. <br>• Speed control. <br>• Word-by-word highlighting waits for v2: Chrome on Android is reported to give unreliable word timings. The sources are old, so this goes on the phone test page. | HSK Nest, impara | STO, SLA, Amira, Bengt, Karin, Oskar, Elias | S |
| G7 | **Double-consonant listening, then dictation.** <br>• "Which did you hear?" with *caro/carro*, *sono/sonno*, *papa/papà*: one or two items per lesson, not a separate mode. <br>• Dictation of one sentence from the story just read, graded by the normal checker. <br>• The angle: Swedes already hear *vit/vitt*, so this is pure USP. <br>• Only if the phone voice makes the doubles clearly audible: this goes on the speech test page. | impara | PM, ITA, SLA, Bengt, Marco, Elias. MKT says v2 | S–M |
| G8 | **A six-person verb grid, including formal *Lei*.** <br>• Each cell is marked right or wrong on its own, and the grid is followed by one sentence that uses the verb. <br>• Swedish has one form for all persons (*jag/du/hon talar*), so the endings are the new thing to learn. <br>• Linnea asks for the Swedish pronouns and a translation next to it. | impara | ITA, Saga, Linnea | S |
| G9 | **Translation and layout checks.** <br>• Tests that every UI key exists in sv and en, that placeholders and plurals match, and that Italian text is never given a UL version. <br>• A fake development language that makes every string 40% longer. <br>• Every screen must work at 320 px width with 200% text, with no "…" cut-offs and no ALL CAPS. <br>• Italian text is marked `lang="it"`, so screen readers pronounce it as Italian. | Zmaj, AnkiDroid | DEV, UX, Oskar | S |
| G10 | **Accessibility settings.** <br>• Follow the phone's "reduce motion" setting, plus an in-app switch. <br>• The grade buttons form a full-width bar at the bottom, at least 56 px tall, with icon + word + colour, and a size setting of 100/125/150%. | AnkiDroid, Zmaj | UX, Amira, Bengt, Oskar, Peter | S |
| G11 | **Backups in two layers.** <br>• A snapshot inside the app before every migration (keep the last 5). <br>• A "Back up now" button that sends a JSON file through Android's share menu. <br>• Settings shows "last backup: 12 days ago" and never nags. | AnkiDroid | DEV | S |
| G12 | **App updates only between lessons**, offered on the Today screen. Plus a test that loads an old log with new content and fails if any progress is lost. | impara | DEV | S |
| G13 | **A rules file for the AI assistant, and one "done" command.** <br>• The rules: IDs are user data, the log is append-only, no network calls at runtime, Italian is never translated, native corrections win. <br>• `npm run check` runs types, lint, tests, content validation, translation checks and a license check, in under a minute. | Zmaj | DEV | S |
| G14 | **Rotate exercise types.** Never the same type twice in a row, and the skills are balanced over the week. Applies only between activities, never inside a story. | HSK Nest | RET, Peter | S |
| G15 | **Words that keep failing ("leeches") are re-taught, not drilled harder.** <br>• After about 5 failures: show the word's contrast note, etymology or a new example, then restart it. <br>• The word is also listed for Edvard as a likely content problem. | AnkiDroid | PM, MKT, RET, Jonas | S |
| G16 | **"Looked up 3 times: add it?"** And a word met in a story never creates a duplicate card. | HSK Nest | Johan, Karin, Jonas | S |
| G17 | **Resume exactly where you stopped**, plus a quiet progress bar and "about 3 min left". | — | Johan, Peter, Amira | S |
| G18 | **Story-based lesson template, filled by expected time.** Default in seconds: chapter A 120 → 3 drills from chapter A's sentences 90 → dialogue 90 → chapter B 60 → capped reviews 60 → vocabulary 60. Every drill sentence comes from the story world. | impara, HSK Nest | STO | S |
| G19 | **Character list, running-gag log and a *tu/Lei* table as content files.** The validator checks who says *tu* or *Lei* to whom, a typical AI error. | Zmaj | STO | S |
| G20 | **FSRS target retention 0.90, set in config and not shown to the user.** No fitting to personal data before a few hundred reviews. Log actual retention against the target. | AnkiDroid, HSK Nest | SLA (Jonas wants fitting later) | S |
| G21 | **License hygiene from day one.** <br>• A `THIRD-PARTY-NOTICES` file and an in-app "Licences" screen. <br>• Content under CC BY-SA (impara, Zmaj) is reference only, never adapted: it would force our content to be BY-SA too, which undoes a paywall. <br>• v1 uses only the browser's own voices, which are never redistributed. <br>• Tatoeba sentences (CC BY) are allowed with ID and author stored per item; their audio is not. | — | LEG | S |

## 2. Decisions for Edvard

| ID | Question | Panel view | My recommendation |
|---|---|---|---|
| **Q6** | **Must every piece of content exist in both Swedish and English in v1?** | Against: DA, PM, DEV, MKT. You are the only v1 user; English roughly doubles the most expensive work, and the Swedish USP doesn't apply in English. For: nobody argued for it. | Keep the translation-ready code and **both UI languages**. For content, the validator *requires* `sv` and only *warns* about missing `en`, which falls back to `sv`. Write English content after lesson 15 passes the kill criteria. The schema has `en` from day one, so adding it later is writing work, not code work. |
| **Q7** | **"Mistake cards": a wrongly answered exercise comes back in later sessions until it's right in 2 separate sessions.** | For: RET, SLA, MKT, Saga, Elias, Peter. SLA has evidence that relearning spread over sessions lasts. Against: DA, PM, Jonas, because it is a second scheduler next to FSRS. | **One scheduler.** A wrong grammar or sentence exercise becomes an FSRS item for its grammar point, and the repeat uses a different sentence with the same grammar (so the answer key isn't just memorised). Words are excluded, since FSRS already has them. The repeats count against the review cap (R7). |
| **Q8** | **Challenge to your decision: "I don't know" is neutral.** | SLA: for a card that was already learned, not remembering is a lapse in FSRS's model. Leaving it out makes the memory estimates too high and the "known" figure flattering. New cards can stay neutral. This is reasoning, not a study. | **Keep it neutral for now.** The log is the master record, so this can be replayed later. After 4 weeks, check how often "I don't know" hits cards you had already learned. If it's frequent, switch learned cards to "Again". |
| **Q9** | **Challenge to your decision: production cards rated by self-rating.** | SLA: self-ratings correlate only about 0.47 with measured performance, and "known" counts the production card, so self-rating would inflate it. Linnea distrusts the 4 buttons; Saga admits she would cheat. | Production cards are graded **only by checked answers** (typed, or speech where it works). The self-rated vocabulary round feeds **recognition** cards. Add an optional quick typed attempt before "Reveal", and log how self-ratings compare with checked answers for the same word. |
| **Q10** | **"Your words" list: three problems.** | (a) PM: with two memories per word, which one sets the colour? (b) UX: `--red` and `--green-mid` have the same lightness (contrast 1.10, which I re-measured and confirmed), so colour-blind users see weak and strong words alike, and `--yellow` fails on paper (2.10). (c) RET: on day 1, ~480 blue "unseen" words is a backlog wall. | (a) The **production** state sets it; recognition-only words get a "recognised" label. (b) Strength as a fill icon ◯ ◔ ◑ ●, with words grouped under headings; colour only decorates. (c) List only words you've met, plus one line: "480 still ahead". |
| **Q11** | **Flag colour.** | UX: `--yellow` as text or icon on paper is 2.10, below the minimum of 3. UX suggested `--soil` text on a `--yellow-soft` box, but I measured that at **3.89, which fails** the 4.5 needed for normal text. | Flags use a `--yellow-soft` box with normal `--text` (11.1) and a ⚑ icon, so the meaning never rests on colour. Fold this into the open palette question. |
| **Q12** | **Challenge to your example verb trio parlare / comunicare / sognare.** | ITA: it isn't one pattern. *comunicare* adds an h (*comunichi*, *comunichiamo*), so a learner writes *\*comunici*. *sognare* → *sogniamo* (some sources also accept *sognamo*). | First trio: **parlare / abitare / lavorare**. Teach -care/-gare verbs as their own later step. |
| **Q13** | **Put the vocabulary round before the last chapter, so the lesson ends on the story?** | STO: a cliffhanger followed by flashcards loses its punch. | Try both orders in the 5-lesson content test, then decide. |
| **Q14** | **Short scripted dialogues in v1?** | STO, Elias, Peter: yes. You play a story character, the app speaks the other lines, you type or say your line and then reveal. No speech recognition is needed. Effort M. It was listed for later (N5). | Write one dialogue per lesson in the plain-text content test. Build app support after the 5-lesson slice works. |
| **Q15** | **Benchmark against impara-italiano.** | DA: use it for a week next to your own lessons. PM: 3 days is enough. | **3 days** of impara A1 (English interface) during the content test. Note what you miss and what you don't. If our lessons don't feel clearly better, narrow the project. |
| **Q16** | **A written v1 list and a "not" list.** | DA, PM | Yes. I'll write it after this round's decisions, as one page: what's in v1, what's out, and the rule that a new item must push one out. |

## 3. Later (v2 or after)
- Word-by-word read-along highlighting, which needs pre-recorded audio with timings.
- Pre-recorded audio named by a fingerprint of the Italian sentence, so a new UL needs no new audio (RET). Use paid Azure voices, never the free Edge voices (LEG: unclear rights).
- An optional AI re-check of rejected answers with the learner's own key, which can only accept (MKT). LEG: off by default, send no IDs or log data, needs a privacy notice. Bengt: never in the main flow.
- Placement and skip-ahead tests (Marco, Elias), already listed as C8.
- "I already know this" marking, which only affects recognition (Karin, Marco).
- Showing the next interval on the grade buttons, in the advanced view only (Jonas).
- Importing your own texts or a class word list (Karin, Saga).
- An Anki export with typed-answer cards (DEV).
- A coverage figure measured against an Italian frequency list (RET, Elias, Bengt); builds on R11.
- A content rule: dialect forms get "that's Calabrian; standard is …" rather than "wrong" (Marco).

## 4. Avoid
- Swipe gestures and gesture mapping (DA, PM; R8 already says plain buttons).
- The CILS exam simulation, a 14-tense conjugator and 14 exercise types: impara's breadth is not our game (PM).
- Reusing impara's code. DEV: plain JavaScript with globals, so porting costs more than rewriting. The exception is its verb tables, which could serve as a development-only test aid; their license is unclear, so they never ship.
- Adapting any CC BY-SA content (LEG).
- Marko: stay with React (DEV).
- Backlog numbers on the Today screen, ALL CAPS labels, and colour as the only signal: seen in Zmaj and Anki (UX, Peter, Bengt, Karin).
- A sign-up wall. An account, if ever, is offered after the first lesson with "keep going without" (RET).

## 5. Notes for later stages
- **Public-release gate (LEG):**
  - a license inventory checked on every build;
  - a privacy policy, required by Google Play even when no data is collected, and its Data safety form;
  - an in-app "delete all data" button next to export.
  - A paid launch adds Swedish terms of sale with the 14-day cancellation right, and a check of the accessibility law.
  - LEG cited some statutes from memory, so a lawyer should confirm before launch.
- **Pricing anchors (RET):**
  - HSK Nest: €10 a month.
  - Babbel: about €96 a year.
  - Vendor data puts a year-one Education payer at about $23.
  - All of this points well below Babbel. Parked with the other business items.
- **Oskar's "cream background"** is already covered: `--white` is `#FDFAF4`, a warm off-white.
