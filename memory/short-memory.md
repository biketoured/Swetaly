# Short memory — current state

_Last updated: 2026-12-06 (evening)_

## Where things stand
- **Content phase.** The design is decided (`project-overview.md`, `docs/architecture.md`, `docs/v1-scope.md`); no app code yet.
- **Built 2026-12-06 (lasting facts in long memory):** the lesson loop and `/lesson-loop` skill, the checker, the review pages, 11 tests, the 100-lesson curriculum, world files for the 5 arcs plus side stories.
- **L001 "Ciao eller buongiorno?" is done** (2026-12-06, Edvard happy). The lesson YAML stays `status: draft` until the native check.
- **L002 "Lei è tedesco?" is done** (2026-12-06). Giorgio and the mother say *tu*, Axel keeps *Lei*. The -o/-a special is trimmed, with the plural behind "Läs mer". 1 warn is kept (*Lei* 2× standalone; the teacher advised it).
- **L003 "Non capisco!" is done** (2026-12-06). 0 block, 3 warn kept (all from "Ho tempo!"); 79 words; coverage 94.9%. YAML stays status: draft until the native check.
- **Procedure review done (2026-12-06):** 6 panel members; merged into `proposals/procedure-review-2026-12-06.md` with decisions D1–D9 waiting for Edvard (D1 = pause after L005 for the 2-week test). Fixed now: accent grading back to the decided rule (L002-e06, L003-e06), the n-no-non wording, and side.yaml's answered questions.
- **L004 "Ho fame!" is done** (2026-12-06, "Yes, L004 done"). His step-6 edit "E Giulia? Lei ha fame!" made bare *e* a side word: 0 block, 1 warn kept (4 side words); 80 words; coverage 95.0%. Numbers 0–20 moved to L008 (bar, prices).
- **L005 "Basta, grazie!" is done** (2026-12-06). With it, L001–L005 are done (Edvard: "I am done with the 5 first lessons"). Checker: 0 block, 9 warn, all kept (L002 1, L003 3, L004 1, L005 4).
- **L006 "Un latte, per favore!" is done** (2026-12-07; Edvard moved on to L007). Checker 0 block, 5 warn, 88 words.
- **L007 "Vorrei riposare un po'" is at step 4** (2026-12-07): the road to Verona, the hikers (Axel and the German, nonna's bag, "La bottiglia… è tua", "È la mia bottiglia di vino!") and Jacob at an Autogrill (pay at the till first; "Lei è americano?" "Sì… e un po' italiano!"; cliffhanger "Tutto bene?"). New grammar point g-poss-intro (brief; full point L039). 7 reviews merged; checker 0 block, 4 warn, 90 words. 2026-12-08: step 5 done (q1 "Sì" kept + the hiker's "Un po' per me?"; q2 read as C, to confirm; q3 numbers 1–12 in L008); checker 0 block, 4 warn, 91 words. **Waiting for Edvard's feedback or OK**, then L008 step 3 (D1′ = B: keep writing).
- **L008 sketch saved** (2026-12-08) in content/drafts/L008.md §2 (Jacob pays for the tyre, water and a panino; numbers 1–12, cento, mi scusi), with Claude's notes in §1 (tyre vs the engine in L007's cliffhanger; paprika is a false friend; "mi scusi" to a cashier; qualche + singular). Edvard's decisions on the notes are under §2 (engine, not tyre; salame + mozzarella/insalata/pomodoro; mi scusi; cinquanta; uno = un). Step 3 after L007 is done.
- **Curriculum (2026-12-07):** L008 became a core lesson (the meeting), so 71 core + 29 filler; L007 is the road to Verona.
- **Procedure decisions D1–D9 wait until after L005** (Edvard: "Let's do L004 and L005 before evaluating. Keep these decision questions for that point").
- **Learner test view built (2026-12-07, second session):** `tools/learner-test/` + `scripts/build-learner.mjs` + `scripts/serve-learner.mjs`, `npm run learner` / `npm run serve:learner`. L001–L006 step by step, as on the phone, with tap glosses, TTS, answer checking, re-queue and a local log with "Kopiera". Tests 18/18. Smoke-tested in an isolated headless Chrome at 412 px: all 6 lessons finish, 0 JS errors. **Not yet run on Edvard's phone.** Waiting for Edvard: USB or Wi-Fi on the work laptop (VPN adapter present; Wi-Fi filed as Public in Windows). Background: `proposals/phone-test-readiness-2026-12-06.md`.
- **Unpushed:** 33 commits ahead of origin after the L006 step-6 commit. Edvard pushes himself.

## Recent sessions
- 2026-12-05: vision, scoping, the panel (21 agents), repo reviews (approvals G1–G21, Q6–Q16 recorded), v1 scope, archived example L001.
- 2026-12-06: the phone test (speech recognition is matched strictly; .txt backups), Pizzeria Sorpresa archived, the lesson workflow, the curriculum, L001 and L002 done, L003 drafted, reviewed and at step 4.

## Open, waiting for Edvard (details in todo.md)
- Edvard OKs L006 as done, then L007; D1–D9 in proposals/procedure-review-2026-12-06.md (postponed by Edvard to after L005: now due). D1–D9 after L005.
- The reference exam for the A1 claim (CILS recommended).
- The world-file `open:` questions (needed by about L011).
- Older items: repo-review approvals R1–R11/Q1–Q5, the remaining panel sections 3–5, Swetaly vs Hippolangus, palette roles, go/stop criteria.
