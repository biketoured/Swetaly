# Short memory — current state

_Last updated: 2026-12-05_

## Where things stand
- **Build has started (2026-12-05).** Structure approved (`docs/repo-structure.md`), v1 scope drafted (`docs/v1-scope.md`), and lesson 1 drafted in the YAML format (`content/`). No app code yet.
- **New workflow (2026-12-05):** Edvard writes stories with `content/templates/lesson-builder.md` into `content/drafts/`; Claude builds the YAML lesson. Claude's L001 is archived as an example. Known-words idea dropped (per-lesson known_words instead).
- Waiting for Edvard: his first story draft. Phone test done 2026-12-06; conclusions written into architecture §4/§6 and v1-scope.
- Node.js v26.14.0 is installed.
- The git repo is pushed to the private GitHub repo https://github.com/biketoured/Swetaly (branch `main`).
- Files:
  - `project-overview.md`: the plan, and the single source of truth.
  - `docs/architecture.md`: the technical design.
  - `HANDOFF.md`: superseded; written by another tool.
  - `proposals/`: the panel's output.
  - `memory/`

## Session 2026-12-05 (summary)
- Vision → 10 scoping questions → decisions.
- Source checks: CEFR vocabulary sizes, Frantastique reviews, Web Speech API, Expo speech.
- Proposal panel of 9 agents over 2 rounds. Edvard approved the 5 convergence points: the Swedish-speaker USP; foundation first, with the engine layers moved to long-term; drop the 10-second penalty; FSRS-based "known"; no hostage-taking or guilt.
- Reviewed HANDOFF.md. Edvard approved all 8 recommendations, with changes to evaluation (mix of self and automatic), accents (never wrong: Hard or Good) and lesson anatomy (1–2 stories + exercises + vocabulary reveal). "I don't know" is neutral.

## Repo inspiration review (done, awaiting approval)
- The nine agents reviewed ulangi, zmaj and hsknest, including their screenshots.
  - Digest: `proposals/repo-review-digest.md`.
  - Approval list: `proposals/repo-review-final.md` (R1–R11 to borrow, Q1–Q5 decisions).
  - Images are in the scratchpad (temporary).
- All three repos are GPL/AGPL, so no code can be reused, only ideas.
- Consensus: HSK Nest's calm paper look, Zmaj's story reader, neither app's points machine.

## Panel round on 5 repos (done 2026-12-05; decisions recorded)
- Repos: impara-italiano, Anki-Android, hsknest, zmaj, marko. All 21 panel members answered.
- Digest: `proposals/repo-review-2-digest.md`. Approval list: `proposals/repo-review-2-final.md` (G1–G21 to borrow, Q6–Q16 decisions).
- Strongest signals: undo (8 members); typo guard so one keystroke that makes another valid form is wrong (7); contrast notes written per UL, not translated (5); 4 experts challenge English content in v1 (UI strings in both stays).
- Challenges to earlier decisions: "I don't know" neutral (SLA), self-rated production cards (SLA), "Your words" colours fail for colour-blind users (UX, contrast 1.10 verified by me), verb trio comunicare is irregular in spelling (ITA).
- I measured `--soil` on `--yellow-soft` at 3.89 (fails 4.5), so I corrected the UX agent's flag proposal in Q11.
- Edvard decided Q6–Q16 the same evening (see long memory). Open: approval of G4, G5, G9, G10, G12–G21; "Your words" (Q10, W1–W5) decided and recorded; G1–G21 all approved. Next: the v1 list and "not" list (Q16), then the 5-lesson content test.

## Open now
- Decided late on 2026-12-05: "I don't know" (due within 1–3 days), lessons of about 8 minutes with an ET per activity, and the GitHub repo.
- Waiting for Edvard:
  - the repo-review approvals (R1–R11, Q1–Q5);
  - the round-2 repo-review approvals (G1–G21, Q6–Q16 in `proposals/repo-review-2-final.md`);
  - is "Swetaly" the new app name?
- **CORRECTION (2026-12-05):** I earlier wrote that panel sections 3–5 were approved. That was wrong. Edvard's "yes to all your recommendations" answered the HANDOFF questions, not the panel list. Explicitly approved from the panel so far: only the 5 convergence points.
  - Still unapproved: the rest of section 1 (e.g. C5 "due reviews first, then a cap on new items" replacing the 70/30 split; dropping competitive elements), plus sections 2–5.
  - project-overview.md still has the 70/30 split (§6.3) and "Competitive elements" (§10) until he decides.
- Next big step: the content test (5 lessons as plain text), then scaffolding the app.
- 2026-12-06: Edvard started draft `content/drafts/L00X` (Matteo and Silvia, a Tuscan village, Pizzeria Sorpresa) and asked Claude to write the pizzeria chapter with a pizza-name twist. Claude wrote chapter 2 only ("Quattro Stagioni" taken literally: "ci vuole un anno"), which ties in his grammar point ci vuole / ci vogliono and his special on *vorrei*. His chapter 1 is untouched; Italian fixes were proposed in chat, not applied. Drafts are not committed (Edvard's files).
- 2026-12-06 (afternoon, working on my own by Edvard's mandate): built the lesson workflow.
  - Docs: `docs/lesson-workflow.md`, a skill `/lesson-loop` (`.claude/skills/lesson-loop/`) and a work-file template.
  - Tools: the checker `npm run check:content`, the review pages `npm run pages` (built in `build/pages/`, served by `npm run serve:pages` on port 8766), and 9 tests (`npm test`).
  - Content: skeleton world files for the 5 arcs plus side stories.
  - Research saved in `proposals/`: checker-rules, curriculum-research, core-words-L1-10.
  - Two verification research jobs are running: an A1 grammar order from more sources, and CEFR-graded word lists (Kelly).
  - Next: `content/curriculum.yaml` + `docs/curriculum.md` (the order, verified), then step 1 for L001.
- 2026-12-06 (later): **Curriculum done:** `content/curriculum.yaml`, `docs/curriculum.md`. 70 core + 30 filler lessons. The order was verified against 13 courses + 8 syllabi, and the checker enforces it (a test covers it). **L001 work file created** (`content/drafts/L001.md`), at step 2: waiting for Edvard's wishes on the idea "Ciao eller buongiorno?". Open question for Edvard: which A1 exam the claim refers to (CILS recommended, the strictest).
