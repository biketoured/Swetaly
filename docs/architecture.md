# Hippolangus — technical architecture

Technical companion to `project-overview.md`. The product plan lives in the overview; this file covers *how the code is built*.

- Origin: the technical sections of `HANDOFF.md` (written by another tool), adapted to the decisions of 2026-12-05.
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

## 3. Content
- Content is written in **YAML**, one file per lesson, and compiled to JSON by a script. YAML allows comments and doesn't break on a missing comma.
- Every item has a **permanent ID** that is never reused. The validator fails if an ID with progress disappears.
- **The validator fails on:** duplicate IDs, missing translations or answers, unknown exercise types, broken references, excerpts without source metadata, invalid CEFR levels, missing required fields, and wrong-answer options that have not been approved.
- **Excerpt `licenseStatus`:** `personal-only` (e.g. film or song quotes for Edvard's own use), `public-domain`, or `licensed`. A public build automatically excludes `personal-only`.
- `checked_by`: who reviewed the Italian (native-speaker check).
- Exercises are generated from sentences as drafts. Every auto-picked wrong option needs Edvard's approval.

## 4. Lesson anatomy (decided 2026-12-05)
```text
Lesson (one theme or area, e.g. "at the bar")
  ├─ 1–2 short story chapters, each followed by exercises:
  │    grammar (e.g. verb trio), speaking, writing, multiple choice, listening
  │    → automatically checked
  └─ Vocabulary round at the end:
       prompt → hidden translation → "Reveal" → user rates themself
       (Again / Hard / Good / Easy) → FSRS
       → self-evaluated
```
Self-evaluation is used where the app can't check reliably (vocabulary reveal, speaking). Everything else is checked automatically.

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

No synonyms are accepted until a reviewed "also accepted" list exists. The "I was right" button overrules the checker, is logged, and flags the item for a content fix.

**"I don't know" (decided 2026-12-05): neutral, but it brings the item back soon.**
- No FSRS rating is applied, so the memory estimate is not lowered the way "Again" lowers it.
- The item's due date is overridden to fall within the next 1–3 days.
- A new item does not stay "new"; it gets scheduled into that 1–3-day window.
- Every press is logged as a `dont-know` event.
- Known risk: it can be used to dodge "Again". Check in the log how often a "don't know" is followed by a correct answer.

**Session composition:**
- Each lesson takes about 8 minutes. Every activity has an `et` (expected time, in seconds) in the content, and the session builder fills the lesson using these.
- A lesson mixes lesson-specific content (stories and their exercises) with FSRS-due reviews, repetition of mistakes and random elements.

## 6. Data: the event log is the master record
- **Event (append-only):**
  - ids: `eventId`, `installId`, `schemaVersion`, `contentVersion`
  - `timestamp` and `type`, where type is one of `app-opened`, `session-started`, `session-finished`, `session-abandoned`, `answer`, `flag`, `override` or `export`
  - for answers: `itemId`, `exerciseId`, `skill`, `answer`, `result`, `rating`, `responseTimeMs` and `mode` (focus/chill)
- **ItemState:** the FSRS card state for each item. It is a cache that can always be **recomputed from the log**.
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

## 10. Handover criterion
A colleague can clone the repository, run the install, start the app and run the tests by following only the README.
