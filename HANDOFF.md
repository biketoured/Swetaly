> **SUPERSEDED (2026-12-05).** Kept for reference only. This file was written by another tool.
> - Product plan and decisions: `project-overview.md` and `memory/long-memory.md`.
> - Technical design: `docs/architecture.md`.
>
> Where this file disagrees with those, they win. Examples: FSRS from the start, works offline, YAML content, no analytics, no simulated personas, stories in the first slice.

# Hippolangus — Colleague Handoff and MVP Delivery Plan

**Status:** Planning complete; implementation not started  
**Prepared:** 2026-12-05  
**Primary language pair:** Swedish -> Italian  
**Working name:** Hippolangus

This document is the implementation handoff. It describes the product, agreed scope, proposed architecture, content model, delivery phases, acceptance criteria, and unresolved decisions.

---

## 1. Product mission

Hippolangus is a distraction-light language-learning app whose central motivation is the learning itself, not streaks, side quests, artificial currency, or decorative rewards.

The intended experience is:

- Minimal, sleek, and Anki-like
- Efficient rather than playful
- Available on a phone-shaped interface in a browser and installable as a PWA
- Rich in useful grammar, practical vocabulary, and cultural context
- Designed around short sessions of approximately five minutes
- Generous with a free core
- Built so a paywall, accounts, and synchronization can be added later

The app should be culturally immersive without presenting excerpted copyrighted text as public-domain material or using it without approval.

---

## 2. Current decisions

| Area | Decision |
|---|---|
| Working name | Hippolangus |
| Product type | Mobile-first progressive web app |
| Development environment | Desktop browser at phone dimensions |
| Target phone | Android |
| Primary learner | Swedish speakers learning Italian |
| Initial CEFR scope | A1, with a full A1 as the eventual MVP goal |
| Beta content | 5-10 complete sessions for initial testing |
| A1 vocabulary target | Approximately 500 words |
| Session length | Roughly five minutes |
| Session structure | Mixed exercises with a concise summary at the end |
| Course structure | Mostly fixed/linear, with daily review mixed in |
| Review algorithm | Proposed: simple Again / Hard / Good / Easy first, with future FSRS migration |
| Priority skills | Reading, writing, and flashcard/grammar learning first |
| Lower-MVP-priority skills | Speaking, cultural excerpts, and feedback polish |
| Speaking approach | Browser-first investigation; Android Web Speech API is preferred if usable |
| Writing matching | Accept minor spelling variants and accents; flag small differences |
| Offline policy | Not required in the initial build; start as online-only |
| Progress storage | Local device storage first |
| Analytics | Anonymous analytics plus local progress |
| Account | Deferred; decide after core UX testing |
| Paywall | Deferred; do not block or complicate the MVP |
| Cultural content | Use original content or clearly approved/licensed material only |
| Feedback | In-app feedback, including text and exercise context |
| Feedback privacy | Reports may contain lesson/exercise context, diagnostic logs, and screen details |
| Development workflow | Edit content and code locally, see changes immediately |
| First success metric | Useful feedback from at least 10 beta personas, initially simulated by the creator |

---

## 3. MVP user journey

```text
Open app
  -> Today
  -> Start approximately five-minute session
  -> Session builder presents new material and due review items
  -> Exercise loop
       -> Read prompt
       -> Submit answer
       -> See immediate concise feedback
       -> Update local progress
       -> Repeat mistakes or weak items when appropriate
  -> Session summary
       -> Learned today
       -> Items needing review
       -> Next session
  -> Stop
```

The session should stop after a concise summary. It must not automatically start another session or show distracting reward sequences.

The learner should be able to close the app and return later without losing session progress or review state.

---

## 4. MVP feature scope

### 4.1 In scope

#### Today screen

- Next session
- Estimated duration
- Session start
- Overall A1 progress
- A short list of due review items
- No streak-pressure UI
- No leaderboard
- No side quest

#### Learning session

- Fixed or mixed exercise selection
- About five minutes of active learning
- Immediate feedback
- Tolerant answer checking
- Mistake re-presentation in the same session
- Session summary

#### Exercise types

The initial implementation should support a small, reusable set of exercise definitions:

1. **Flashcard**
   - Prompt
   - Reveal answer
   - Again / Hard / Good / Easy

2. **Multiple choice**
   - One prompt
   - 3-4 answer choices
   - Single correct response

3. **Typed translation**
   - Target or source word/phrase
   - User enters text
   - Tolerant match

4. **Sentence completion**
   - Missing word or phrase
   - Typed or selected answer

5. **Grammar explanation**
   - Short explanation
   - Pattern example
   - Quick practice

6. **Listening**
   - Browser TTS playback
   - Typed or selected response
   - Replay control

7. **Speaking prototype**
   - Prompt
   - Record/recognize response if Web Speech API is usable
   - Otherwise capture or replay using a manual fallback

#### Progress and review

- Per-item memory state
- Due date
- Recent result history
- Again / Hard / Good / Easy state
- Last reviewed date
- Weakness indicators
- Daily review queue
- Mistake re-queue within a session
- Local-only persistence

#### Content

- Vocabulary items
- Grammar concepts
- Lesson definitions
- Story text
- Short cultural excerpts
- Peculiarities
- Exercise definitions
- Source records for cultural material

#### Feedback

- Visible feedback button
- Free-text report
- Current lesson ID
- Current exercise ID
- App state summary
- Diagnostic logs
- Non-sensitive screen details
- Local-only submission until a backend is selected

### 4.2 Out of initial MVP scope

- Native iOS app
- Native Android package
- User accounts
- Cross-device synchronization
- Leaderboards
- Streak gamification
- Side quests
- Virtual currency
- Shop or subscriptions
- Multiplayer
- Public user-generated content
- Community moderation
- Paywall and entitlement enforcement
- Advanced pronunciation scoring
- AI tutoring chat
- AI-generated questions at runtime
- Comprehensive offline mode
- Full A1 completion in the first testable prototype

---

## 5. Proposed technical architecture

### 5.1 Recommendation

Use a **mobile-first PWA built with React and TypeScript**.

Recommended supporting packages should be selected only after a short dependency/license check:

- React
- TypeScript
- Vite
- Vitest
- React Testing Library
- PWA plugin
- IndexedDB wrapper or a small typed repository
- Open-source FSRS implementation with a compatible license

No native framework is required for the first prototype.

### 5.2 Reasons

- Fastest route from laptop to phone-shaped testing
- Speech and TTS can be tested directly in Chrome on Android
- No app-store packaging for the prototype
- Browser deployment can remain inexpensive
- A PWA can later be wrapped or replaced without changing content and progress-domain code
- Node and package tooling are required; setup is substantially smaller than a native build

### 5.3 Repository structure

```text
/
  README.md
  HANDOFF.md
  package.json
  vite.config.ts
  public/
  src/
    app/
    components/
    content/
    exercises/
    feedback/
    learning/
    progress/
    storage/
    analytics/
    test/
  content/
    lessons/
    vocabulary/
    grammar/
    excerpts/
  memory/
```

The repository structure is a target, not a requirement to create empty folders that add no value.

### 5.4 Browser compatibility

Test Chrome on Android. Optional fallback browsers can be added after the core flow works.

Required browser APIs for the first prototype:

- localStorage or IndexedDB
- Web Speech Synthesis for TTS
- Web Speech Recognition for a speaking prototype
- PWA installation APIs are desired but not required for beta testing

---

## 6. Content architecture

Start with typed JSON for structured, reproducible content. Markdown can be introduced for story and explanation bodies once the exercise and lesson schemas are stable.

The content format should be:

- Validated before runtime
- Human-editable
- Separately licensed/provenanced
- Independent of presentation
- Stable enough for future cloud synchronization

Example structures are illustrative and should be formalized into source schemas.

### 6.1 Lesson

```json
{
  "id": "a1.it.001",
  "level": "A1",
  "title": "Presenting yourself",
  "status": "draft",
  "targetItems": ["word.ciao", "word.mi-chiamo"],
  "grammarConceptIds": ["grammar.present.tense.basic"],
  "exerciseIds": [
    "exercise.a1.it.001.flashcard",
    "exercise.a1.it.001.multiple-choice"
  ]
}
```

### 6.2 Vocabulary item

```json
{
  "id": "word.mi-chiamo",
  "language": "it",
  "sourceLanguage": "sv",
  "term": "mi chiamo",
  "translation": "jag heter",
  "partOfSpeech": "phrase",
  "difficulty": 1,
  "tags": ["a1", "introduction"],
  "audio": "tts",
  "notes": "Reflexive verb form"
}
```

### 6.3 Exercise

```json
{
  "id": "exercise.a1.it.001.multiple-choice",
  "type": "multiple-choice",
  "prompt": "How do you say \"jag heter\"?",
  "choices": ["mi chiamo", "come stai", "parlo svedese", "buongiorno"],
  "answer": "mi chiamo",
  "linkedItemIds": ["word.mi-chiamo"],
  "linkedGrammarIds": ["grammar.present.tense.basic"],
  "difficulty": 1
}
```

### 6.4 Cultural excerpt

```json
{
  "id": "excerpt.example.001",
  "text": "Approved Italian text",
  "sourceTitle": "Source title",
  "sourceType": "film",
  "sourceYear": 0,
  "sourceUrl": "",
  "licenseStatus": "approved",
  "translation": "Approved Swedish translation",
  "notes": "Context and usage"
}
```

Until an excerpt has an explicitly approved `licenseStatus`, it must not appear in public distribution.

### 6.5 Validation

Add a content-validation script that fails on:

- Duplicate IDs
- Missing translations
- Missing exercise answers
- Unknown exercise types
- Broken item or grammar references
- Missing source metadata on excerpts
- An excerpt that is not marked approved
- Invalid CEFR level values
- Missing required fields

The app should also show a clear developer error if invalid content bypasses validation.

---

## 7. Session builder

For MVP testing, use a deterministic rule-based builder before introducing an adaptive model.

### Proposed baseline

```text
60-70% new material
30-40% due and weak review
```

Wrong answers should immediately re-queue:

- the same item later in the session
- closely related items at a low priority
- the item again in the daily review queue

The exact review algorithm should start deliberately simple. Anki-style FSRS can replace or sit behind the initial implementation after the MVP data model is proven.

### Rating mapping

The UI can expose the four ratings, but the local model only needs:

```text
Again  -> interval 10 minutes; low memory state
Hard   -> short interval; limited gain
Good   -> normal interval; normal gain
Easy   -> long interval; strong gain
```

The 10-minute Again interval and the other intervals should be constants in one scheduling module so they are easy to change.

### Initial weak tracking

Track simple counters:

- total attempts
- correct attempts
- incorrect attempts
- correct streak
- last seen
- due date
- related grammar concept IDs
- related exercise skill

Avoid introducing a probabilistic learner model in the first prototype.

---

## 8. Answer matching

The typed answer evaluator should:

- Normalize Unicode
- Normalize whitespace
- Make accents significant by default
- Accept punctuation differences
- Accept one or two small spelling changes
- Preserve the exact correct answer for feedback
- Never silently mark a different meaning as correct
- Show why an answer was rejected

A practical first implementation:

1. Trim whitespace.
2. Lowercase consistently.
3. Normalize Unicode.
4. Remove harmless punctuation.
5. Compare exact normalized text.
6. Use edit distance for small typo acceptance.
7. Do not accept synonyms until a verified synonym list exists.
8. Return a detailed result: exact, accepted variant, typo, wrong, or empty.

Accent handling should accept a missing accent as a small mismatch in the prototype, but the UI should explicitly mark it as needing correction.

---

## 9. Speaking prototype

### 9.1 Browser-first test

Create a small isolated speech test before adding it to lessons:

- Italian `it-IT`
- Swedish `sv-SE`
- Microphone permission
- Recognition availability
- Recognition result
- Recognition failure
- TTS playback
- Mobile browser behavior

If recognition works well enough, use it as a beta prototype.

If it fails:

- Play the TTS example
- Let the learner speak
- Let the learner mark the attempt as practiced
- Defer automated grading

Do not block core lesson access if microphone permission is denied.

### 9.2 Privacy

The UI must disclose that speech recognition may send audio to the browser vendor's recognition service. Until the service is verified, do not claim that speech data stays on-device.

---

## 10. Progress data

Use typed repositories and keep UI components independent of storage implementation.

Proposed data entities:

```text
LearnerSettings
  id
  sourceLanguage
  targetLanguage
  displayName (optional)
  analyticsConsent
  microphoneConsent

ItemProgress
  itemId
  attempts
  correct
  incorrect
  streak
  lastSeenAt
  dueAt
  memoryState

LessonProgress
  lessonId
  startedAt
  completedAt
  exerciseResults

ExerciseResult
  exerciseId
  itemIds
  skill
  answer
  normalizedAnswer
  status
  responseTimeMs
  rating
  timestamp

FeedbackReport
  reportId
  text
  lessonId
  exerciseId
  appContext
  diagnostics
  screenDetails
  createdAt
  submittedAt
```

No account is required for the MVP. All data can remain on-device until future synchronization is implemented.

---

## 11. Analytics

Anonymous analytics may answer:

- session started
- session completed
- exercise shown
- exercise answered
- answer result
- average response time
- lesson left
- feedback opened
- feedback submitted
- speech recognition available/denied/error

Do not send free-text feedback, voice audio, or screen contents to an analytics provider unless the report explicitly permits it and the implementation has a clear privacy policy.

Capture only metrics needed for beta improvement.

---

## 12. In-app feedback

The feedback button should remain accessible but visually quiet.

The report should include:

- Required free-text box
- Current lesson ID
- Current exercise ID
- Exercise type
- Application state
- Safe diagnostic metadata
- Screen details needed to reproduce a layout problem
- Timestamp
- App version

The report must not automatically include:

- Microphone audio
- Full typed answer history
- Personal data not entered by the learner
- Local IP or account identifiers

For the prototype, feedback can be downloaded or copied locally. It should not be sent to a third-party service until the colleague and creator agree on the destination and privacy treatment.

---

## 13. Visual direction

Use an Anki-inspired reading and testing surface:

- Neutral light/dark theme
- Limited accent color
- Large prompt text
- Short feedback text
- Black-and-white interface icons
- Minimal illustration
- No confetti
- No fake point bursts
- No animated mascots
- No congratulatory full-screen overlays
- No social pressure

One restrained progress indicator is allowed if it clearly communicates completion.

The implementation should use semantic HTML, keyboard support, readable contrast, visible focus states, and 44-pixel minimum touch targets.

---

## 14. Initial delivery phases

### Phase 0 — Development setup

- Confirm Node.js installation
- Confirm PWA route
- Initialize package tooling
- Initialize git repository
- Add README and contributor instructions
- Add linting and test scripts
- Create a phone-sized development shell

**Exit criterion:** a colleague can clone the repository, install dependencies, run the app, and run tests.

### Phase 1 — Content and storage foundation

- Define schemas
- Add one approved 5-10-session beta course
- Add approximately 20-30 initial vocabulary items
- Add one grammar concept
- Implement local storage
- Implement JSON validation

**Exit criterion:** invalid content is rejected and valid content appears in the app.

### Phase 2 — Exercise engine

- Implement flashcard
- Implement multiple choice
- Implement typed answer
- Implement tolerant answer checking
- Implement lesson progression
- Implement session summary

**Exit criterion:** one complete five-minute session works end to end.

### Phase 3 — Listening and grammar

- Add TTS
- Add listening exercise
- Add concise grammar explanations
- Add linked grammar and vocabulary items

**Exit criterion:** a user can hear, read, and translate an example in a mixed session.

### Phase 4 — Review and progress

- Implement Again / Hard / Good / Easy scheduling
- Implement due review queue
- Implement session mistake re-queue
- Implement basic weakness counters
- Persist progress locally

**Exit criterion:** progress survives reload and completed items return in a review queue.

### Phase 5 — Speaking and feedback prototypes

- Add isolated speech test
- Add microphone permission state
- Add recognition fallback
- Add feedback report
- Add anonymous analytics hooks behind configuration

**Exit criterion:** speech failure does not break the app and a feedback report can be generated.

### Phase 6 — Beta hardening

- Test with 10 simulated personas
- Track completion, wrong answers, frustration points, and session times
- Fix crashes and accessibility issues
- Complete 5-10 beta sessions
- Verify content source status

**Exit criterion:** 10 beta persona runs complete without app-breaking defects and yield usable improvement notes.

---

## 15. Testing plan

### Unit tests

- Answer normalization
- Accent and typo matching
- Spaced review scheduling
- Session builder
- Exercise validation
- Local progress updates

### Component tests

- Flashcard reveal
- Multiple-choice submission
- Typed answer result
- TTS control
- Speech permission and fallback
- Feedback report generation

### End-to-end tests

- Start session
- Answer exercises
- Reach summary
- Reload and preserve progress
- Return due items
- Re-submit a wrong answer
- Reject invalid content
- Submit feedback locally

### Persona testing

Create at least 10 synthetic beta personas with varying:

- accuracy
- answer speed
- typos
- missing accents
- microphone availability
- trust in the app
- preference for review or new material

Record:

- completion rate
- session duration
- wrong-answer count
- repeated mistake count
- navigation friction
- feedback submitted

---

## 16. Acceptance criteria for the first prototype

The first prototype is complete only when:

- [ ] It runs in a phone-sized browser on desktop
- [ ] It runs as a mobile web app on Android Chrome
- [ ] It opens to a simple Today screen
- [ ] It starts a mixed session
- [ ] It provides a session summary
- [ ] It supports at least flashcards and typed answers
- [ ] It supports one listening exercise using TTS
- [ ] It accepts minor spelling and accent variations safely
- [ ] It stores progress locally
- [ ] It schedules due reviews
- [ ] It re-queues mistakes in the session
- [ ] It validates content
- [ ] It contains 5-10 complete beta sessions
- [ ] It can open and populate an in-app feedback report
- [ ] It contains no unapproved cultural quotation
- [ ] It has no streak, leaderboard, shop, or side quest
- [ ] It can run through 10 synthetic persona sessions

---

## 17. Open decisions

| Priority | Decision | Recommendation |
|---|---|---|
| High | PWA or Expo | PWA for MVP |
| High | First review implementation | Simple Again/Hard/Good/Easy constants, then assess FSRS |
| High | Account timing | No account for initial beta |
| High | Speech recognition | Prototype Web Speech API on Android Chrome first |
| High | Cultural excerpts | Approve each source individually |
| Medium | A1 level criteria | Vocabulary, grammar, reading, listening, writing, optional speaking |
| Medium | Progress thresholds | Do not implement absolute thresholds until beta data exists |
| Medium | "I don't know" behavior | Treat it as a failed answer with no evidence weight |
| Medium | Verb trio scaling | Start by matching identical verb conjugation patterns, then increase difficulty |
| Medium | Focus/Chill mode | Defer until core session UX is proven |
| Medium | FSRS vs simple model | Add FSRS behind the progress abstraction, not in exercise components |
| Low | Permanent app name | Keep Hippolangus working name until beta |
| Low | Paywall policy | Reserve data/entities and feature gating, but do not build UI |

---

## 18. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Speech recognition unavailable or poor | Isolated prototype and manual fallback |
| Native Android installation feels difficult | PWA-first development |
| Progress model becomes too complex | Start with counters and a simple scheduler |
| Content creation becomes the bottleneck | Typed schemas and a validation script |
| Copyrighted excerpts appear publicly | Approval status and source metadata are mandatory |
| Analytics privacy expectations are unclear | Local-only beta reporting; vendor analytics after consent |
| "No gamification" is too severe to retain users | Measure intrinsic progress and error-free session completion before adding any reward |
| Scope expands past A1 | Freeze beta scope at 5-10 sessions |
| Local data loss | Export and import progress before account sync is available |
| UI becomes inconsistent | One component library, one content exercise renderer |

---

## 19. Definition of architecture quality

The implementation should pass these checks:

- UI components do not directly access IndexedDB
- Exercise components do not implement scheduling
- Scheduling is isolated from content schemas
- Answer matching is isolated from UI
- Speech recognition is optional
- Analytics is replaceable
- Feedback reports are generated from a typed report builder
- Account identity is not assumed by progress tables
- Cultural content is never rendered without valid source metadata
- Future monetization can be feature-gated without rewriting lesson behavior

---

## 20. Colleague onboarding

The colleague should begin with:

1. Read this document.
2. Read `project-overview.md`.
3. Review `memory/long-memory.md`.
4. Confirm Node.js, git, and PWA prerequisites.
5. Initialize the repository only after confirming that Node.js is appropriate.
6. Implement Phase 0.
7. Stop and verify before moving to content authoring.
8. Do not implement accounts or a paywall until the core session engine is stable.

The existing project contains planning documents but no application code.

---

## 21. Suggested first sprint

Build only:

- React/TypeScript shell
- Phone-sized centered layout
- Today screen
- 1 lesson
- 20 sample cards
- Flashcard, multiple-choice, and typed-answer components
- Local storage
- Simple review scheduler
- Session summary
- Developer content validation

Defer:

- Microphone
- Cultural excerpts
- Stories
- Analytics dashboard
- Dark mode
- Accounts
- Sync
- Paywall

This creates a complete vertical slice before expanding the number of lessons or exercise types.
