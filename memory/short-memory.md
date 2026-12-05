# Short memory — current state

_Last updated: 2026-12-05_

## Where things stand
- Design phase is nearly done. No app code or content yet.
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

## Open now
- Decided late on 2026-12-05: "I don't know" (due within 1–3 days), lessons of about 8 minutes with an ET per activity, and the GitHub repo.
- Waiting for Edvard:
  - the repo-review approvals (R1–R11, Q1–Q5);
  - is "Swetaly" the new app name?
- **CORRECTION (2026-12-05):** I earlier wrote that panel sections 3–5 were approved. That was wrong. Edvard's "yes to all your recommendations" answered the HANDOFF questions, not the panel list. Explicitly approved from the panel so far: only the 5 convergence points.
  - Still unapproved: the rest of section 1 (e.g. C5 "due reviews first, then a cap on new items" replacing the 70/30 split; dropping competitive elements), plus sections 2–5.
  - project-overview.md still has the 70/30 split (§6.3) and "Competitive elements" (§10) until he decides.
- Next big step: the content test (5 lessons as plain text), then scaffolding the app.
