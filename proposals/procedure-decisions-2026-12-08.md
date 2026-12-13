# Procedure decisions D1–D9, updated (2026-12-08)

> **Status 2026-12-13 (Edvard):** D8 (time logging) dropped: unnecessary. D5, D6, D7 and D9: no large gain seen; parked. Re-check each fact below before acting on any of them (written 2026-12-08).

Edvard postponed D1–D9 (`proposals/procedure-review-2026-12-06.md`) until after L005. L005 is done, L006 too, and L007 is at step 4, so they are due. This page rewrites each decision for where things stand now: what has happened since, the options and a recommendation. The reasons and the panel's arguments are in the original file. Every "since then" fact was checked in the files on 2026-12-08.

**Write your answer on each `Svar:` line.**

---

**D1. The 2-week test: closed.** On 2026-12-07 you replaced it with a one-sitting test of the lessons in the learner test view (`tools/learner-test/`). L001–L002 are tested; L003–L007 are next. The question that remains:

**D1′. Write L008 before or after your test of L003–L007?**
- Since then: lessons are getting longer (below, D6b). Your test measures minutes per lesson and where you stop, and that could change the story length and the number of exercises for L008 onwards.
- **A. Finish L007, test L003–L007, then start L008** (recommended). The test takes about one sitting.
- B. Keep writing; apply what the test shows from the next lesson on.

Svar: **B** (Edvard, 2026-12-08: "B, I keep going with creating lessons").

**D2. Native-speaker check.**
- Since then: 7 lessons are drafted and 0 are checked (`status: draft` and `checked_by: null` in all seven). Later lessons reuse earlier lines, so an error spreads.
- Size: the teacher estimated about 120 rows for L001–L003, so roughly 280 rows for L001–L007 (scaled, not measured).
- **A. Build the check sheet now (generated from the YAML: lines with speaker, exercise keys, usage claims, ≤ 3 "what would you say?" questions), check L001–L007 in one batch, then every 3 lessons** (recommended). It must be done before friends test the lessons.
- B. Only before the lessons go to friends.
- C. Outside the workflow, as now.
- Also: do your native contacts read Swedish, or should the sheet be in English?

Svar: **Skip for now; check at lesson 20** (Edvard, 2026-12-08: "Let's skip the native check at this stage. At lesson 20 it can be a good idea."). Sheet language still open.

**D3. Reviewers per lesson.**
- Since then: L004–L007 all used 7 agents (their work files say "7 agents"). There are no new data on overlap.
- **A. Core lessons: teacher, story editor, SLA researcher, Linnea and 1 rotating persona (5). Fillers: teacher, story editor and Linnea (3)** (recommended).
- B. Keep 7.
- C. 4 everywhere.

Svar: **B, keep the 7 reviewers** (Edvard, 2026-12-08: "the lesson creation is really good at the moment, so don't strip it down. I just meant the block review of lesson 1-7 is stripped down", i.e. the light one-sitting test now, a thorough test at L020).

**D4. Plan the stories per arc.**
- Since then: two stories are running (Axel from L001, Jacob from L006, meeting in L008), and the curriculum says "how the six stories share the remaining slots is not decided" (`docs/curriculum.md`). No world file has an outline or timeline yet.
- **A. Outline Axel and Jacob now (end state, 4–6 milestones, the meeting, set-ups with their payoffs, the state after each lesson); Roger before L011** (recommended).
- B. Only a timeline (the state after each lesson).
- C. Keep planning lesson by lesson.

Svar: **C, no arc outlines** (Edvard, 2026-12-08: "I would not like to plan too much ahead. It is better if creativity decides which story comes next."). Instead, step 1 of each lesson gives him three inputs: a grammar suggestion, the owed words, and new-word candidates (the top remaining words of the frequency list). Roger starts somewhere in L011–L014. Also: main lessons become L001–L070, extras E001–E030 (details being settled).

**D5. Flexible curriculum slots.**
- Since then: you have already swapped twice. L004 with L006 (2026-12-06), and L006–L007 with the fillers L008–L009 (2026-12-07; your rule: core lessons first, fillers later). It works, but the rule is only in memory and in curriculum comments.
- **A. Write the protocol you already use into `docs/lesson-workflow.md`** (recommended; about 10 minutes):
  - fit a wish as phrases within the budget;
  - otherwise swap slots if the `requires` order allows (the checker already blocks a bad swap);
  - fillers move behind the core lessons.
- B. Leave it unwritten.

Svar:

**D6. Tune the checker.**
- Since then:
  - **(b) Length:** L004–L007 are all over the 80-word cap (83, 98, 88 and 90 words), each kept with a warning. The warning has become noise.
  - **(a) Double count:** coverage still equals 1 − side share (`rules.mjs` lines 138–142). L006 and L007 got both warnings for the same fact.
  - **(c)–(e):** unchanged. The only checker change since was letting *e* and *un* count as known words (your decision).
- **A. All of (a)–(e), in order, with tests** (recommended; about one session). For (b): 50–100 words in L4–10, adjusted after your test if the minutes say so.
- B. (a)–(c) now, (d)–(e) later.
- C. None.

Svar:

**D7. Automate manual steps.**
- Since then:
  - Item 4 is partly done: the unnamed-speaker labels are one shared list (`scripts/lib/roles.mjs`, 2026-12-08) used by both page builders.
  - Still open in item 4: the mother has two ids (`mamma` 2× in L002, `chiara` 7× in L003 onwards).
  - Items 1–3, 5 and 6 are not built.
- **A. Items 1–3 and 6 now** (work-file tables and diff, a pre-commit check, `npm run status`, `accepted_warns`); the id merge when no lesson is being edited (recommended).
- B. Items 1–3 only.
- C. None.

Svar:

**D8. Log time per step.**
- Since then: nothing is logged. The work files have no writing times, and git timestamps only give wall-clock upper bounds (for example L002 ≈ 1.7 h and L003 ≈ 2 h from step 1 to done, including waiting for you).
- **A. Yes: you note your minutes per step in §7; Claude notes its own** (recommended).
- B. No.

Svar:

**D9. Grade codes in exercises.**
- Since then: unchanged. `common_errors` uses `hard` for a register error, which is not in architecture §5, and the checker does not validate `result:`.
- **A. Add `register` (graded Hard), allow only the listed codes, and let the checker validate them** (recommended; small).
- B. Leave as is.

Svar:
