# Hippolangus — technical architecture

Technical companion to `project-overview.md`. The product plan lives in the overview; this file covers *how the code is built*.

- Origin: the technical sections of `HANDOFF.md` (written by another tool; deleted 2026-12-12; in git history), adapted to the decisions of 2026-12-05.
- Status: target design. No code exists yet.

---

## 1. Stack
- A mobile-first **PWA** (web app installable on the phone): React + TypeScript + Vite, tested with Vitest and React Testing Library, with a PWA plugin for offline use.
- **FSRS** via an open-source library (e.g. ts-fsrs). Check its license and maintenance first.
- Local storage: IndexedDB behind a small typed repository layer. Ask the browser for persistent storage.
- Target device: Chrome on Android. Development happens in a desktop browser at phone size.
- Node.js v26.14.0 LTS, installed 2026-12-05.

## 2. Architecture rules (keep the code easy to hand over)
1. UI components never access storage (IndexedDB) directly; they go through repositories.
2. Exercise components do not schedule. Scheduling lives in one module.
3. Scheduling is isolated from the content schemas.
4. Answer checking is isolated from the UI and is a pure function, so it is easy to test.
5. Speech recognition and TTS are optional. The app works fully without a microphone.
6. Progress data never assumes an account exists, so accounts and sync can be added later.
7. Cultural content is never rendered without valid source metadata.
8. All tunable numbers (intervals, caps, thresholds) live in one config module.
9. **Every UI text is translatable from day one (decided 2026-12-05).**
   - No interface text is hard-coded. Every string goes through a translation key, and there is one file per UI language.
   - Starting UI languages: **English and Swedish**, with a language switcher in the settings.
   - Dates, numbers and plurals are formatted for the chosen UI language.
   - Layouts must tolerate longer translations, since some languages run 30–40% longer than English.
   - **UL and TL (decided 2026-12-05).** The user picks a **UL (user language, the interface language)** and a **TL (target language, the language being learned)**.
     - The whole app is in UL + TL, as in Frantastique: menus, instructions, explanations, translations and glosses are in UL; the learning material is in TL.
     - UL can be changed at any time, and the interface switches immediately.
     - TL is fixed to Italian for now, but stored as a setting so more TLs can be added later.
     - Starting ULs: English and Swedish.
   - This settles the earlier question: **explanations follow the UL.**
   - Content therefore needs UL fields per language, e.g. `translation: {sv: …, en: …}`.
   - **v1 content is Swedish only (decided 2026-12-05, panel Q6).**
     - The schema has an `en` field from day one, but it stays empty for now.
     - The validator *requires* `sv` and ignores a missing `en`.
     - If the user picks English, the menus and buttons are in English, while content (glosses, explanations, questions) falls back to Swedish.
     - English may become the default later; adding it is then writing work, not code work.
   - **Contrast and trap notes are written separately for each UL, never translated (decided 2026-12-05, panel G3).**
     - Each note has its own ID and a tag for the ULs it applies to, e.g. `misleads: [sv]`.
     - A Swedish note (fönster/finestra) is simply not shown to an English user. Later, English users get their own traps (*sono bene*, *parenti* ≠ parents).
     - Nothing is ever matched by position in a list; always by ID.
   - Proposed tool: i18next / react-i18next (believed MIT; license to be checked).

## 3. Content
- Content is written in **YAML**, one file per lesson, and compiled to JSON by a script. YAML allows comments and doesn't break on a missing comma.
- Every item has a **permanent ID** that is never reused. The validator fails if an ID with progress disappears.
- **The validator fails on:** duplicate IDs, missing translations or answers, unknown exercise types, broken references, excerpts without source metadata, invalid CEFR levels, missing required fields, and wrong-answer options that have not been approved.
- **Excerpt `licenseStatus`:** `personal-only` (e.g. film or song quotes for Edvard's own use), `public-domain`, or `licensed`. A public build automatically excludes `personal-only`.
- `checked_by`: who reviewed the Italian (native-speaker check).
- Exercises are generated from sentences as drafts. Every auto-picked wrong option needs Edvard's approval.

**Word entries and glosses (decided 2026-12-05, panel W5 and ITA):**
- **Nouns are always shown with their article, and the Swedish gloss mirrors it with the definite form:** `il libro – boken`, `gli occhiali da sole – solglasögonen`.
  - Edvard's reason: knowing *il libro* means knowing *un libro* and *i libri*, and without the gender you can't use the noun.
  - Format: no parentheses. All 11 personas voted for this, because brackets make the article look optional. They are AI role-play, so treat this as a range of opinion, not user data.
- Where *l'* hides the gender, write it out: *l'acqua – vattnet* (femininum).
- Irregular plurals are shown: *l'uomo – gli uomini*.
- Verbs are shown as the infinitive with "att": *parlare – att tala, att prata*. The form actually met is shown under it.
- Fixed expressions are one entry each (*avere fame – vara hungrig*). Homographs are separate entries with separate strength (*la pesca* – persikan / fisket).
- Glosses give 1–2 meanings, with no abbreviations.
- Glosses are written by us; each word stores a `source` / `licence` field (LEG: copying a whole dictionary or word list can be protected under Swedish database law).
- Merged or split words use a `replacedBy` map, checked by the validator, so progress is never lost.

**Also approved from repo round 2 (Edvard, 2026-12-05; details in `proposals/repo-review-2-final.md`):**
- **G4:** story words store only a word-list ID; the meaning is written once per UL in the word list. A story word with no link stops the build.
- **G5:** native-speaker corrections live in `content/corrections/` keyed by ID, and are applied last, so they always win. Each UL text stores a fingerprint of the Italian it came from, so it is flagged when the Italian changes.
- **G9:** tests that every UI key exists in sv and en, that placeholders and plurals match, and that Italian is never given a UL version. A fake 40%-longer development language. Every screen works at 320 px with 200% text. Italian text is marked `lang="it"`.
- **G10:** follow the phone's reduce-motion setting, plus an in-app switch. Grade buttons are a full-width bottom bar, at least 56 px tall, with a size setting.
- **G12:** app updates are offered only between lessons, plus a test that old logs survive new content.
- **G13:** a rules file for the AI assistant in the repo, and `npm run check` as the single "done" command (under 1 minute).
- **G14:** never the same exercise type twice in a row, except inside a story.
- **G15:** words that keep failing (leeches) are re-taught with a note or new example, and listed for Edvard as possible content problems.
- **G16:** "Looked up 3 times: add it?" A word met in a story never creates a duplicate card.
- **G17:** resume exactly where you stopped, with a quiet progress bar and "about 3 min left".
- **G18:** a story-based lesson template filled by expected time. **Adjusted:** scripted dialogues went to long-term (Q14), and the lesson now ends with a dessert (Q13). New default in seconds: chapter A 120 → 3 drills from chapter A 90 → chapter B 90 → capped reviews 60 → vocabulary 60 → dessert 30.
- **G19:** a character list, a running-gag log and a *tu/Lei* table as content files, checked by the validator.
- **G20:** FSRS target retention 0.90, in config, not shown to the user; no fitting to personal data before a few hundred reviews; log actual retention against the target.
- **G21:** license hygiene: `THIRD-PARTY-NOTICES` and an in-app licences screen; CC BY-SA content is reference only; browser voices only in v1; Tatoeba sentences allowed with per-sentence credit.

## 4. Lesson anatomy (decided 2026-12-05)
```text
Lesson (one theme or area, e.g. "at the bar")
  ├─ 1–2 short story chapters, each followed by exercises:
  │    grammar (e.g. verb trio), speaking, writing, multiple choice, listening
  │    → automatically checked
  ├─ Vocabulary round:
  │    prompt → hidden translation → "Reveal" → user rates themself
  │    (Again / Hard / Good / Easy) → FSRS
  │    → self-evaluated
  └─ "Dessert" at the very end (decided 2026-12-05):
       a fun fact or a quote, as in Frantastique. No rating.
       (Film or song clips: long-term, rights needed.)
```
Self-evaluation is used where the app can't check reliably (vocabulary reveal, and speaking when recognition is unavailable). Everything else is checked automatically.

**Speaking with speech recognition (decided 2026-12-06, from the phone test):**
- The transcript is compared with the target **strictly**: the same normalising steps as typed answers (lowercase, punctuation removed, §5), then an exact match or an "also accepted" variant. No typo tolerance.
- Reason: in the phone test, every correctly said sentence came back exact ("un cappuccino per favore"). Every attempt with a strong Swedish accent came back as something else ("con cappuccino…", "on cappuccino…", "un alieno…"). Edvard wants those to count as not correct.
- The confidence score is ignored: it was 0.97 on wrong transcripts.
- A mismatch shows "Jag hörde: …" and offers *try again*. Open: whether a mismatch may lead to self-rating, and whether speaking results feed FSRS at all (decide when speaking exercises are built).
- **Lessons 1–6 (the first five core lessons; "1–5" before the 2026-12-08 renumbering): speaking is judged very lightly (Edvard, 2026-12-06, L001 review).** Speak items are listen-and-repeat with the Italian on screen (`mode: repeat`), not recall from Swedish, and they are not FSRS reviews (`fsrs: false`). After a mismatch the learner can retry or tap "Jag sa det". Reason: four reviewers feared a lesson-1 "Jag hörde: …" discourages beginners, and the phone test misheard *un* even for a fluent speaker. The checker warns when an L1–5 speak item lacks these fields (`lightSpeakingUpTo` in `scripts/checker-config.mjs`).
- Caveat: tested on one speaker. Beginners may get many mismatches; watch the logs.

**Self-evaluation stays for vocabulary, both directions (decided 2026-12-05, panel Q9).**
- The panel's researcher warned that self-ratings can overstate what you know.
- Edvard's reason for keeping them: the same words are also checked automatically in the exercises, which acts as an outside check.
- Every rating is logged with its source (`auto` or `self`), so the two can be compared later.

**Self-rating has a ceiling (decided 2026-12-05, panel W1).**
- Self-ratings move a word up or down, but can only bring it to ◑ (Växer, half full; see §6).
- Once a word reaches ◑, it stops appearing in the self-rated vocabulary round. From then on it only appears in checked formats, where the learner must answer or use the word correctly: typed sv → it, a gap in a sentence, dictation, and so on.
- Only a checked correct production answer can bring a word to ● (Sitter, "known").
- **Consequence for content:** every word needs at least one checkable production format. The minimum is a typed sv → it prompt, which can be generated from the word entry itself, so this adds no writing.

**Read-along and listening (panel G6, G7, 2026-12-05):**
- Stories can be read aloud by TTS one sentence at a time, with the current sentence highlighted, a speed control and an optional unscored "say it along" step. Word-by-word highlighting waits for v2.
- Double-consonant listening (*caro/carro*, *sono/sonno*): one or two items per lesson, plus dictation of a sentence from the story. **Confirmed for v1 (phone test 2026-12-06):** 20/20 correct in a blind test on the OnePlus 12 voice, at speeds 1.0 and 1.2. Caveat: one listener, one voice; papa/papà not yet heard.
- **Phone test 2026-12-06:** start and end events fired for every sentence, so sentence highlighting works. The voice sent 0 word-boundary events, so word-by-word highlighting needs recorded audio (v2).
- Free browser voices for testing. Any voice choice for a public app is decided before launch.

## 5. Answer checking
Steps: trim → normalise Unicode and whitespace → lowercase → remove harmless punctuation → exact compare → "also accepted" list → edit distance for small typos.

Possible results: `exact`, `accepted-variant`, `accent-mild`, `accent-meaning`, `typo`, `wrong`, `empty`, `dont-know`.

The correct form is always shown, and the result always says why.

**Accent rules (decided 2026-12-05). A missing accent is never "wrong":**

| Case | Example | FSRS rating | Feedback |
|---|---|---|---|
| Mild: the accent doesn't change the meaning | perche → perché, citta → città, verra → verrà | **Good** | flagged |
| Meaning-changing: the accent separates two words | e/è, da/dà, si/sì, la/là, ne/né, se/sé | **Hard** | flagged, with the two meanings |
| Wrong accent direction | verrá → verrà | treated as mild → **Good** | flagged |

**Typo guard (decided 2026-12-05, panel G2):**
- A one-keystroke typo, including two swapped letters, gives "almost right", rated Good and flagged.
- Not when the typo produces another valid Italian word or form (*parlo/parla*, *gatto/gatti*, *anno/ano*). That is `wrong`, with feedback on the form.
- Single vs double consonant (*fato/fatto*, *caro/carro*) is a protected pair, handled like the meaning-changing accents: rated Hard and flagged.
- This needs a list of all word forms per item, generated from the content and conjugation data.

No synonyms are accepted until a reviewed "also accepted" list exists. The "I was right" button overrules the checker, is logged, and flags the item for a content fix.

**"I don't know" (decided 2026-12-05): neutral, but it brings the item back soon.**
- No FSRS rating is applied, so the memory estimate is not lowered the way "Again" lowers it.
- The item's due date is overridden to fall within the next 1–3 days.
- A new item does not stay "new"; it gets scheduled into that 1–3-day window.
- Every press is logged as a `dont-know` event.
- Known risk: it can be used to dodge "Again". Check in the log how often a "don't know" is followed by a correct answer.
- **Re-confirmed 2026-12-05 (panel Q8):** stays neutral, also for cards already learned. After 4 weeks of use, check in the log how often it hits learned cards. Because the log is the master record, a later change can be replayed over the full history.

**Undo (decided 2026-12-05, panel G1):**
- One tap undoes the last answer. An `undo` event cancels it in the log; nothing is deleted, and FSRS state is recomputed.
- Only the last answer in the current session can be undone. Every undo is logged, so the undo rate can be checked.

**Repeating mistakes across sessions: one scheduler (decided 2026-12-05, panel Q7):**
- A wrongly answered grammar or sentence exercise becomes an FSRS item for its grammar point.
- The repeat uses a different sentence with the same grammar tag, so the learner can't just memorise the answer.
- Words are excluded, since FSRS already schedules them.
- These repeats count against the review cap (R7). There is no second scheduler next to FSRS.

**Word lookups (decided 2026-12-05):**
- In stories, tappable words have a soft-coloured **dashed underline**. Tapping one shows the 1–2 most common meanings in a bar at the bottom.
- A lookup is free and neutral: it is logged as a `lookup` event and gives no FSRS rating, positive or negative.

**Self-ratings (decided 2026-12-05):**
- A self-rating counts the same as an automatically checked answer, up to the ceiling in §4 (W1): self-ratings alone never take a word past ◑.
- Every rating is logged with its source (`auto` or `self`), and a weighting setting in the config module (default 1.0) allows a change later.

**No timer or answer strength in v1 (decided 2026-12-05):**
- No time penalty, no visible timer, no strength weighting.
- Response time is still logged silently, so it can be analysed later.

**Session composition:**
- The default mix is **70% new, 30% review**. A user who gets more answers wrong gets a higher share of review.
- Each lesson takes about 8 minutes. Every activity has an `et` (expected time, in seconds) in the content, and the session builder fills the lesson using these.
- A lesson mixes lesson-specific content (stories and their exercises) with FSRS-due reviews, repetition of mistakes and random elements.

## 6. Data: the event log is the master record
- **Event (append-only):**
  - ids: `eventId`, `installId`, `schemaVersion`, `contentVersion`
  - `timestamp` and `type`, where type is one of `app-opened`, `session-started`, `session-finished`, `session-abandoned`, `answer`, `dont-know`, `lookup`, `exposure`, `undo`, `reset`, `add-word`, `flag`, `override` or `export`
  - for answers: `itemId`, `exerciseId`, `skill`, `answer`, `result`, `rating`, `responseTimeMs` and `mode` (focus/chill)
- **ItemState:** the FSRS card state **per item × direction**: `recognise` (it → sv) and `produce` (sv → it), decided 2026-12-05. The produce card is created once the recognise card is stable; "known" counts the produce state. **[Superseded 2026-12-09: "känt" = recognition mastered, "bemästrat" = production mastered; see the revised "Your words" block below.]**
- **"Your words" list (v1):**
  - **[SUPERSEDED 2026-12-05, see below]** Each word shows a colour from `--red` (weak) through `--yellow` to `--green-mid` (strong); unseen and new words are `--sky-deep`. Each word also has a text label or symbol, so colour is never the only signal.
  - **Revised 2026-12-05 (panel Q10 and W1–W5; full design in `proposals/your-words-design.md`, approved):**
    - (a) Strength follows the **production** state; words whose meaning is stable but that can't yet be produced are grouped as "Förstår".
    - (b) Strength is shown as a fill icon (◯ ◔ ◑ ●), with words grouped under state headings; colour only decorates. Reason: `--red` vs `--green-mid` measures 1.10, so red-green colour-blind users can't tell them apart.
    - (c) Only words the learner has met are listed, plus one line such as "455 ord till kommer i senare lektioner", instead of a wall of unseen words.
  - **Groups (decided 2026-12-05).** They use FSRS **stability**, which only changes when you answer, never the daily recall chance, so a break doesn't drain the list. The numbers are config settings.

    | Icon | Group | Rule |
    |---|---|---|
    | ● | Sitter / Solid | production stability ≥ `knownStabilityDays` = **21** (W2) **and** at least one checked correct production answer (W1). This is the app's single definition of "known". |
    | ◑ | Växer / Growing | a production card exists, below ●. This is as far as self-ratings can take a word (W1). |
    | ◔ | Förstår / Understood | recognise stability ≥ 7 days; production not started or still being learned |
    | ◯ | Nya / New | met, recognise stability < 7 days |

  - **Revised 2026-12-09 (Edvard), replaces the single grouped list and the "known" definition above:**
    - **Two sections in Ordlista:** **Kända ord** sorts every met word by its **recognition** level (it → sv); **Bemästrade ord** sorts words by their **production** level (sv → it).
    - **Words:** a word is **känt (known)** when its recognition is mastered, and **bemästrat (mastered)** when production is mastered too. The ● rule in the table above (production stability ≥ 21 days and a checked correct production answer) becomes the rule for **bemästrat**. The recognition threshold for **känt** is to be set (proposal: recognition stability ≥ 21 days, mirroring production; Edvard to confirm).
    - **Production is capped at the recognition level** (Edvard, 2026-12-09): a word's production level can never be shown higher than its recognition level.
    - **Word dojo** (v1): the Anki-style review of due **recognition** cards. Its fifth button **"I already know this"** removes the word from the dojo and tags it **känt** (logged as its own event, so it can be undone or replayed). The tag counts as stable recognition, so the produce card can start (rule in ItemState above). A production dojo comes in v2.
  - **"Met" (W3):** the first graded answer or "I don't know" for the word. Words that only appear as support in a story are not added. The learner can add one by hand from the word pop-up ("Lägg till i mina ord"), which is logged as an `add-word` event. G16's "looked up 3 times: add it?" prompt uses the same action.
  - **Detail screen (W4):** the minimal version from the design file. No numbers, search or "practise this word" in v1.
  - No "trouble" group, no red, SVG icons instead of Unicode characters, and A–Z inside each group.
- **Backups (panel G11, 2026-12-05):** a snapshot inside the app before every migration (keep the last 5), and a "Back up now" button that sends the backup through Android's share menu **as a `.txt` file containing JSON** (phone test 2026-12-06: Chrome on Android refused a `.json` file with NotAllowedError, but shared a `.txt` file). Import accepts both file names. Persistent storage was refused for the uninstalled test page; retest after installing the PWA. Settings shows the date of the last backup and never nags.
- **ItemState details:** the FSRS card state for each item. It is a cache that can always be **recomputed from the log**.
- **LearnerSettings:** source and target language, font size, speech rate, mic consent, mode.
- **Export/import:** the full log as JSON, always free. An Anki export comes later.

Because the log is the master record, any rule (answer strength, Focus/Chill weights, level criteria) can be changed later and replayed over the full history.

## 7. Testing
- **Unit tests:** answer normalisation, the accent rules, scheduling, the session builder, content validation, and log → state recomputation.
- **Component tests:** flashcard reveal, multiple choice, typed answer, TTS control, the speech fallback, the flag button.
- **End-to-end tests:**
  - start a session and reach the summary
  - reload the app and check that progress survives
  - due items come back
  - invalid content is rejected
  - export, then import, gives identical state
- **Fake clock and simulated learner:** set "today", then simulate 60 days of answers to test the scheduler without waiting.

## 8. Privacy
- Before first use of speech recognition, show a notice that the audio may be sent to the browser vendor (Google).
- Store consent in the settings.
- No analytics or feedback backend in v1. The event log stays on the device.

## 9. Visual rules
- Large prompt text and an adjustable font size.
- Touch targets of at least 44 px.
- A neutral light/dark theme with one accent colour.
- Black-and-white icons.
- None of these: confetti, mascots, full-screen congratulations, social pressure.
- The session stops after a short summary; "one more round" is a button, never automatic.
- Show the app version on screen, so a stale offline cache is easy to spot.

## 9a. Colour palette (Edvard's, 2026-12-05)

```css
:root {
  --green: #1E3D2F;  --green-mid: #3A6B4A;  --green-light: #6da874;
  --stone: #d4c5ac;  --stone-dark: #9b8f7f; --soil: #7A5C3E;
  --red: #a0503b;    --red-warm: #cc7451;   --orange: #eea66b;
  --yellow: #D4A94A; --yellow-soft: #E8CC7A;
  --sky: #7AAFC4;    --sky-deep: #4A7A96;   --sky-pale: #B8D4E0;
  --gray: #8A8E8C;   --gray-light: #C8CBC9;
  --text: #1A1A18;   --text-muted: #242320; /* original value: #7A7260 */
  --white: #FDFAF4;  --black: #111110;
  --lavender: #9B8AB4; --sage: #7A8C6E;
}
```

**Measured contrast (WCAG formula, computed 2026-12-05):**
- 4.5 is the minimum for normal text.
- 3 is the minimum for large text and UI shapes.

| Pair | Ratio | Verdict |
|---|---|---|
| text on white (paper) | 16.7 | excellent |
| text-muted `#242320` on white | 15.1 | almost the same as `--text`, so not visibly muted |
| `#7A7260` (commented-out original) on white | 4.58 | passes for text; a real "muted" |
| white on green (buttons) | 11.4 | excellent |
| green-mid on white | 5.96 | passes |
| red on white | 5.44 | passes |
| soil on white | 5.88 | passes |
| sky-deep on white | 4.46 | just under 4.5; OK for underlines and icons, not small text |
| red-warm on white | 3.26 | UI and large text only |
| gray / stone-dark on white | 3.19 / 3.04 | UI and large text only |
| **sky on white** | **2.30** | **fails: don't use it for text or underlines on paper** |
| text on yellow-soft / stone / sky-pale | 11.1 / 10.3 / 11.2 | excellent as box backgrounds |
| dark mode: white / sky / green-light / red-warm on black | 18.1 / 7.9 / 6.8 / 5.6 | all pass |

**Proposed roles (to confirm with Edvard):**

| Role | Colour |
|---|---|
| page | `--white` |
| text | `--text` |
| muted text | `#7A7260` |
| primary button | `--green` with white text |
| links and accent | `--green-mid` |
| correct | `--green-mid` |
| wrong | `--red` |
| flag (e.g. missing accent) | `--yellow-soft` box, `--text` text (11.1), ⚑ icon in `--soil` (3.89 on yellow-soft, enough for an icon). Chosen by Claude 2026-12-05 (panel Q11); Edvard may change it. Plain `--yellow` on paper is 2.11 and fails. |
| tap-word dashed underline | `--sky-deep` |
| word popup | `--sky-pale` background |
| fun-fact box | `--yellow-soft` background |
| borders | `--stone` |
| dark mode | `--black` page, `--white` text, `--green-light` / `--sky` / `--red-warm` as accents |

## 10. Handover criterion
A colleague can clone the repository, run the install, start the app and run the tests by following only the README.
