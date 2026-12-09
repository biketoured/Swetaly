# Procedure review after L001–L003 (2026-12-06)

> **Updated 2026-12-08:** the decisions are rewritten for the state after L007 in `proposals/procedure-decisions-2026-12-08.md`. Answer there. This file keeps the panel's reasons.

Edvard asked the panel to "zoom out and evaluate if the current procedure needs refinement or tuning". Six panel members reviewed the lesson loop read-only: the product manager, SLA researcher, story editor, Italian teacher, developer and devil's advocate. Claude merged their reports and checked the key claims against the files. Each decision below has options, a recommendation and an empty `Svar:` line.

## What everyone agrees works (keep)
- **The work file per lesson, with its log.** A colleague can resume a lesson cold, and every slip could be traced. Example: the 10 deviations in L003 §3 "Step 5".
- **The checker.** It blocked the 9 untaught words in Edvard's literal L003 edits; nothing reached a lesson unseen.
- **Questions with options and a recommendation.** Edvard answers in one line.
- **One grammar point per lesson, the `requires` order, owed-word tracking, and listen-and-repeat speaking in L1–5.**
- **Running the checker on Edvard's literal edits first**, keeping a copy, then listing every change.

## Verified problems (Claude checked these in the files)
1. **A decided test was dropped quietly.** Long memory (2026-12-05): "Test the content before the code. 5 lessons in plain text, used for 2 weeks". `docs/v1-scope.md` line 81: "Checkpoint: after the 5-lesson slice, plus two weeks of daily use." The lesson loop simply runs on to L100.
2. **No Italian is native-checked yet.** Long memory line 189 says "not part of the workflow". Later lessons reuse earlier lines, so an error found late spreads.
3. **Rules on paper but not in code.** Rules 1c, 2c, 3c and 3d in `proposals/checker-rules.md` (lines 22, 25, 29, 30) have no code in `scripts/lib/rules.mjs`, so "0 warn" overstates what was checked. Rule 6 had the same problem and was deleted.
4. **Two checker thresholds count the same thing.** Re-read coverage = (K+C+N+T)/total, and side share = S/total, so coverage = 1 − side share (`rules.mjs` lines 138–140). L003's 94.9% and 5.1% were one fact, reported as two warns.
5. **Accent grading drifted from the decision. Fixed now; this was Claude's error.** The decided rule (`docs/architecture.md` §5, 2026-12-05) is "a missing accent is never wrong", and *e* for *è* = Hard. In the review step Claude had made "Chi e?" (L003-e06), like "Lei e italiano?" (L002-e06), a full error. Both are now `result: accent-meaning` (Hard).
6. **The story bible had fallen behind.** `side.yaml` still asked why Axel gets stuck and which F1 race, and it said "every lesson a new place". Fixed now. Still missing: Giulia, the nonna, and one id for the mother (`mamma` in L002, `chiara` in L003).
7. **Plot planning happens inside lesson questions.** Five of L003's seven questions (F1, vineyard length, the girl's name, the gag, the hook) were story planning.
8. **Curriculum slots collide with wishes.** L004 is a fixed filler slot, and your wishes are the L006 slot plus pronouns.
9. **Manual steps that depend on memory:** the story tables are made by an ad-hoc script; your table edits are ported by hand; the path scan before commits is manual; the reviewer rotation is counted by hand; unnamed speakers are a hard-coded map in `build-pages.mjs`.

## Decisions for Edvard

**D1. Pause after L005 and run the test you decided on 2026-12-05?** (most important)
The devil's advocate: the likeliest way the project stalls is 30 polished lessons that nobody has learned from. The product manager says the same, but would stop at L010.
- **A. Write L004–L005, then pause the loop for the 2-week test** (recommended). The cheapest form is the one you decided: "plain text", which means the existing review pages (`npm run pages`) on a phone, without an app. Testers: you, plus 2–4 Swedish beginners if you can find them (you co-wrote the stories, so you aren't a beginner). Measure return days, minutes per lesson, where people stop, and the words they look up. Before it starts, you set the go/stop numbers (todo: N3).
- B. Continue to L010, then test.
- C. Keep writing; test when an app exists.
Svar:

**D2. When does the native check happen?**
The teacher proposes a check sheet generated from the YAML. It has four parts: the dialogue lines (who speaks to whom, with age and relationship), the exercise keys and wrong options, usage claims from the notes and desserts, and at most 3 "what would you say here?" questions. The native speaker marks each row "OK", "correct but unnatural → their version" or "wrong → their fix". The teacher's estimate for L001–L003 is about 120 rows and 30–40 minutes (unmeasured). "Checked" would mean every row was seen and nothing has changed since; a later edit resets the lesson to draft.
- **A. Now for L001–L003, then every 3 lessons** (recommended). Errors are cheapest before L004 reuses the lines.
- B. L001–L005 in one batch, together with the D1 test.
- C. Keep it outside the workflow, as now.
- Also: do your native contacts read Swedish, or should the sheet be in English?
Svar:

**D3. How many reviewers per lesson?**
Today there are 7 agents, about 300k tokens per lesson, roughly 30M for 100 lessons (PM estimate). Findings overlap: 3 reviewers flagged the same *non* point in L003. The devil's advocate warns that 7 AI agents are "close to one opinion given seven times".
- **A. Core lessons: the teacher, story editor and SLA researcher, Linnea, and 1 rotating persona (5 agents). Fillers: the teacher, story editor and Linnea (3)** (recommended). Each brief is narrowed: the story editor gets the world files and checks continuity, the scene, the gag and voice; the teacher gets a standing checklist. Claude removes duplicate findings before merging. About 35% fewer tokens.
- B. Keep 7 everywhere.
- C. 4 agents everywhere (the teacher, story editor, SLA researcher, Linnea).
Svar:

**D4. Plan the story per arc, not per lesson?**
The story editor proposes a "step 0" before each arc: an outline in the arc's world file (end state, 4–6 milestones with target lessons, set-ups and their payoff lessons, the gag ladder), plus a timeline (the state at the end of each lesson: date, place, who is there, what the hero knows and plans). Pencil beats would cover the next 3 lessons, so your spontaneous ideas replace a beat instead of reopening the plan. Claude would update the world files at each lesson's Done (about 5 minutes). Also a short `docs/story-style.md` collecting your taste (the hero chooses, gags grow, real-world mechanics are checked). Cost: about one session per arc.
- **A. Yes; start with the Axel thread now (L004 → Monza), and do Roger before L011** (recommended). `roger.yaml` is still a skeleton with 4 open questions.
- B. Only the timeline and the world-file update at Done; no outlines.
- C. No; keep planning lesson by lesson.
Svar:

**D5. Make the curriculum slots flexible?**
The SLA researcher, PM and devil's advocate propose this protocol for a wish that doesn't fit its slot: (1) fit it as chunks within the budget; (2) swap slots if the `requires` order allows; (3) otherwise park it on the slot where it belongs. Fillers may move ±1 slot (or follow a ratio, about 1 in 3 for L1–10). For L004 this means: *avere* in the singular can move up from L006 (it only requires *essere*), the filler moves to L006, and *noi/voi* wait for the plural verbs. Note that no grammar point for the subject pronouns exists in the curriculum yet (PM), so one would be added.
- **A. Yes, adopt the protocol; for L004, swap with L006** (recommended; this is also option A of the L004 question I asked in chat).
- B. Keep the fixed slots; L004 stays a filler.
Svar:

**D6. Tune the checker?**
- (a) **Remove the double count:** keep one measure of side words, as a count (SLA proposal: "≤ 4 glossed side-word tokens" in L1–10) instead of both coverage and share.
- (b) **Story length for L4–10: 50–100 words** (now 40–80). L003 hit the cap, and the owed words need room.
- (c) **Implement or delete rules 1c, 2c, 3c and 3d,** plus a test that fails when a documented rule has no code (the developer's "docs-vs-code test").
- (d) **New warns from the reviewers' recurring findings:** a new word seen in ≥ 2 different contexts (*non* before ≥ 2 verbs); the answer leaking from the exercise's own prompt (block); one phrase drilled in > 2 exercises; < 1/3 of exercise answers being new sentences rather than story lines.
- (e) **The teacher's automatic Italian checks:** a list of words that need an accent or must not have one; articles from gender and first letters (would catch *uno ragazzo*, *il sciopero*); a possessive without an article; "(artigt)" on every *Lei* line; *tu/Lei* checked against the address table.
- **A. All of (a)–(e), built in this order, with tests** (recommended; about one session).
- B. (a)–(c) now, (d)–(e) after the D1 test.
- C. None.
Svar:

**D7. Automate the manual steps?** The developer's list, by value. Each is small, gets a test, and goes in `scripts/`:
1. `npm run workfile L0NN`: generates the story tables with a line-id column. `npm run workfile:diff L0NN`: reads your edited tables, writes them to `.scratch/`, runs the checker on that copy, and lists the changed lines and the untaught words.
2. A pre-commit hook that scans the staged diff for user paths and AppData (reading the username from the environment, never from a file) and runs the tests and checker. It needs a one-time `git config core.hooksPath .githooks` on each clone.
3. `npm run status`: one table with each lesson's step, YAML status, block/warn counts and native check. This replaces the hand-kept lists.
4. Roles in the world file (Flickan, Pappan, the nonna) with a Swedish label and a flag that they aren't names; one id per person (the mother is `mamma` in L002 and `chiara` in L003).
5. `npm run reviewers L0NN`: prints the reviewers and their brief.
6. `accepted_warns:` in the lesson YAML, so a finished lesson fails if it gains a new finding.
7. Later, with your OK because it touches GitHub: a GitHub Action that runs the tests on push.
- **A. Items 1–6 now, before L004 step 3** (recommended; about one session).
- B. Items 1–3 now, the rest later.
- C. None.
Svar:

**D8. Log time per step?** The 2026-12-05 decision asked for writing time to be measured, but the logs only have dates. The proposal: you note your minutes per step in §7 (Claude can't see your time), and Claude notes its wall-clock time.
- **A. Yes** (recommended). Without times there is no estimate for 100 lessons.
- B. No.
Svar:

**D9. Grade codes in exercises.** `common_errors` now uses `result: accent-mild`, `accent-meaning` and `hard` (L002 uses `hard` for "Sei italiano?", the right sentence in the wrong register). The architecture's list of results has no `hard` and no register case, and the checker doesn't validate the field.
- **A. Add `register` to the result list (graded Hard), use only codes from that list, and have the checker validate the field** (recommended).
- B. Leave as is.
Svar:

## Not adopted, with reason
- **Cutting the reviewers' "ideas" category** (PM): your best turns came from ideas, such as the F1 race and the nonna ending. Ideas instead go to the to-do list with a lesson tag.
- **Splitting `a1.yaml` by letter** (developer): 63 entries now; revisit at about 500.
- **Recalibrating the thresholds now:** `checker-rules.md` already plans it from real lookups after L010, which fits D1.

## Sources
The six panel reports (2026-12-06, read-only) and Claude's checks of `memory/long-memory.md` (lines 58, 189), `docs/v1-scope.md` (line 81), `docs/architecture.md` (§5, lines 133–144), `scripts/lib/rules.mjs` (lines 138–146), `proposals/checker-rules.md` (lines 22–33) and `content/world/side.yaml`.
