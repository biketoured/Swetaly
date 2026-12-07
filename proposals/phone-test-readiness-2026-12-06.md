# What is needed before the 5-lesson phone test (2026-12-06)

Edvard asked: what must be done before L001–L005 can be tested on the phone, as the plan and project overview say? This is an investigation only; nothing was built or changed. Input for D1 in `proposals/procedure-review-2026-12-06.md`.

## What the plan actually says
- **Long memory, 2026-12-05:** "Test the content before the code. 5 lessons in plain text, used for 2 weeks, timing how long each lesson takes to write."
- **Panel F1 / F2** (`proposals/panel-final-for-approval.md` lines 43–44): F1 = 5 lessons in plain text, 2 weeks of use. F2 = a 5-lesson *vertical slice* of the app, checkpoint at lesson 15.
- **`docs/v1-scope.md`, Go / stop:** "Checkpoint: after the 5-lesson slice, plus two weeks of daily use." Criteria (N3): "still to be set by Edvard."
- **D1 option A** (recommended, **not yet answered**: Edvard postponed D1–D9 until after L005): "the existing review pages (`npm run pages`) on a phone, without an app". Testers: Edvard plus 2–4 Swedish beginners. Measure return days, minutes per lesson, where people stop, the words they look up.
- **Project overview §2:** "Testable on the computer as if it were a phone app." That is the scope of the v1 *app*, not of the F1 test.

**A tension to settle first:** F1/D1 is a test *without* an app layout, and F2 is a slice *of* the app. "Testing on the phone app layout" fits F2 better than F1. Which of the two the test should be is Edvard's call (question 1 below).

## State of the content (verified 2026-12-06, 20:3x)
- L001–L003 done; L004 at step 6 (waiting for feedback and §5 q1–q3); L005 not started (no work file). All four YAMLs are `status: draft`.
- Checker: 0 block, 4 warn (all already logged as "kept"). Tests: 11/11 pass.
- L005 must: open with *il cane*, teach *la signora*, and reuse many owed words. The checker lists 21 owed words; the L002 ones (*svedese, italiano, tedesco, Lei, e Lei?*) have their last chance in L005.
- **No Italian has been native-checked yet** (four native-check lists are open in `memory/todo.md`).
- Exercises in L001–L004: 10 translate, 9 gap, 7 choice, 4 dictation, 4 speak (34 in total). ET per lesson: 335–400 s, before the vocabulary round.

## Why the review pages as they are don't work as a learner test (verified in `scripts/build-pages.mjs`)
1. **The answers are shown.** Choice options are marked ✓ in green (line 110); translate shows the Italian answer under the Swedish (line 113); dictation prints the sentence (line 122); speak prints the target (line 127). A learner can't do any exercise.
2. **The Swedish translation sits under every Italian line** (line 163), always visible. The story becomes a parallel text, and "words looked up" can't be measured.
3. **Side-word glosses only appear on hover** (`title=` attribute, line 77). Phones have no hover, so on the phone these glosses are expected to be invisible (not tested on Edvard's phone). That is 11 side words in L001–L004.
4. **No audio.** The 4 dictation and 4 speak exercises (8 of 34) need speech, and listening is a core v1 skill. The TTS code already exists in `tools/speech-test/index.html` (`speechSynthesis`, line 71).
5. **No vocabulary round** (hidden translation → reveal → self-rating). The YAML has no such section, because the app is meant to generate it from `new_words`.
6. **Wrong order for a learner.** The page shows all chapters, then words, grammar and all exercises. The lesson anatomy is chapter 1 → its exercises → chapter 2 → its exercises → vocabulary round → dessert.
7. **Author material is mixed in:** the checker box, coverage %, ET tags, "not approved" options, common errors, and an overview of all 100 lessons.
8. **Nothing is recorded.** D1's four measures (return days, minutes, where they stop, lookups) need either a paper diary or a small log in the page.
9. **Readability items already in todo:** Swedish lines in 15–16 px grey under 18 px Italian (Bengt); grey italics are hard to read (Oskar). The pages have not been checked at 320 px with 200% text (a v1-scope requirement).

## Getting the pages onto the phone (`scripts/serve-pages.mjs`)
- The server binds to 127.0.0.1, so today the only route is a USB cable with Chrome port forwarding, as in the speech test.
- **For two weeks of daily use, this is the weak point.** If Edvard must be at the PC with a cable, "opened unprompted" measures the cable, not the lessons. Outside testers can't use it at all.
- Options:
  - **(a) USB each day:** works now, but adds friction and is Edvard only.
  - **(b) Serve on the home Wi-Fi:** no publishing; only at home with the PC on. Plain http, so the mic is expected to be blocked. TTS is expected to work, but that is untested.
  - **(c) A free static host:** works anywhere and for outside testers. **This publishes the lessons**, and GitHub Pages pages are public even from a private repo. It needs Edvard's explicit OK.

## What happens on days 6–14?
Five lessons of about 6–8 minutes are used up in five days. "Daily use for 2 weeks" needs a plan for the rest:
- one lesson every 2–3 days;
- a daily review: re-read, plus a word round over the ~42 new words.

Without FSRS, the review has no scheduler. One cheap option is a TSV export of the words for Anki, which has FSRS. It is only a test tool, not the v1 "Anki export".

## What must be done, in order
**Must (blocking)**
1. L004 done, and L005 written through to done (the other session).
2. Edvard answers **D1** (test or not, and the form) and sets the **go/stop numbers (N3)** before day 1. Otherwise any result can be read as success.
3. Decide **who tests**: Edvard alone, or plus beginners. This decides hosting (above) and whether the native check must come first.
4. Build a **learner view**: a new script next to `build-pages.mjs`, so the review pages stay as they are.
   - Answers behind "Visa svar". Swedish lines and glosses on tap, counted.
   - Lesson order as in the anatomy; a word round with reveal and self-marking; the dessert last.
   - TTS buttons for story lines, dictation and speak. Only L001–L005 in the index; no checker material.
   - Claude's estimate, unmeasured: about one session.
5. Choose the **phone route** (a/b/c above).
6. Choose **how results are recorded**:
   - a paper or notes-app diary (date, start and end time, where you stopped, words you looked up); or
   - a log in the page with a "Kopiera resultat" button, like the speech test.

**Should**
7. **Native check of L001–L005 before outsiders see them** (D2). Beginners would learn any error that is there.
8. The readability fixes (point 9 above), then check the view on the phone at 200% text.
9. **N4, writing time per lesson:** nothing has been logged. Git timestamps give a rough upper bound, step 1 to done, including the wait for Edvard:
   - L001 ≈ 3.5 h (12:16 → 15:47);
   - L002 ≈ 1.7 h (15:47 → 17:27);
   - L003 ≈ 2 h (17:27 → 19:25).

**Only if outsiders test**
10. Check the two unverified dessert sources (d-lei-signoria, d-soave-svevi), and get Edvard's OK on publishing (option c).

## Follow-up (same day): Edvard leans toward B; aligning the drafts with the app
- **Edvard leans toward B** (learner view). Not yet final.
- **Already app-ready in the format:** permanent IDs, line IDs (for dictation), `mode`/`fsrs` on speak items, `et` per item, `sv`/`en` objects, `new_words` (from which the vocabulary round is generated), and word `forms` (for the typo guard).
- **Gap 1, no grammar tag on exercises.** `docs/architecture.md` §5 says a wrong grammar exercise becomes an FSRS item "for its grammar point", and the repeat uses "a different sentence with the same grammar tag". Checked count: 0 of 34 exercises carry a grammar tag; 10 carry `notes`. Cheap to add now, costly at L100. The checker could enforce it.
- **Gap 2, no spare sentences for repeats.** The same rule needs more than one sentence per grammar point. Option: 1–2 reserve items per point per lesson, kept out of the main flow.
- **Gap 3, wrong options are not approved.** Rule 10 in `content/README.md` requires `approved: true` before `checked`. Today 29 are `approved: false` and 0 are `true`.
- **Coordination:** the other session is editing L004 and L005. Fields should be agreed first, used in L005 as it is written, and backfilled in L001–L004 after L004 is done.
- **Edvard's answers (2026-12-06):** gap 1 later ("partially fulfilled automatically"); gap 2 later, if needed; gap 3 he checks later. Screens: phone width only, also on desktop (a centred phone-width column). Store launch: decided much later.
- **Testers (Edvard, 2026-12-06): A, Edvard alone first.** He will play a few different users. Beginners come later, so for now there is no publishing and the native check can wait. Limit: his results measure return days and usability, not whether the lessons work from zero.
- **Phone route (Edvard, 2026-12-07): B, the Wi-Fi** ("I will always work on this wifi"). **It is his home Wi-Fi** (answered 2026-12-07). No microphone over plain http, so in L1–5 speaking is "Jag sa det" only. **Mic (Edvard, 2026-12-07): A, no microphone in this test**; it comes with the app's real speaking exercises. Lessons can only be used where that Wi-Fi is, with the PC on.
- **Test form changed (Edvard, 2026-12-07): no multi-day phase.** He tests lessons 1–6 in one go (read as "1–6"; to confirm). This replaces the 2-week test (long memory 2026-12-05; D1; the `docs/v1-scope.md` checkpoint). It is now a usability test (layout, flow, minutes per lesson, where he stops, lookups), not a test of return days or retention. To move to long memory and v1-scope once confirmed.
- **Recording (Edvard, 2026-12-07): A**, a log in the page plus an optional comment box, and a "Kopiera resultat" button. He won't clear phone data.
- **Web vs store app:** the PWA was decided on 2026-12-05 (overview §9), and a PWA is "a website plus Add to Home Screen". It can be wrapped for Google Play later as a Trusted Web Activity (Bubblewrap). Store reach, iPhone limits and store commissions matter only at launch; details are in the chat of 2026-12-06.

## Questions for Edvard (one at a time in chat)
1. Which form: (A) the review pages as they are, (B) a learner view of the pages (recommended), or (C) a minimal app slice (F2)?
2. Testers: only you, or also 2–4 beginners?
3. Phone route: USB, home Wi-Fi, or a static host?
4. Go/stop numbers.
5. Native check before the test, or in parallel?
