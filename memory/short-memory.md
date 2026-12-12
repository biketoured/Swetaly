# Short memory — current state

_Last updated: 2026-12-12_

## Where things stand
- **Renumbered 2026-12-08** (Edvard): a lesson's number is its place in the course; core L, fillers E. Written lessons: L001, L002, L003, L005 (was L004), L006 (was L005), L008 (was L006), L009 (was L007), L011 (was L008, at step 6). Ids in this file use the new numbers. Mapping: docs/renumbering-2026-12-08.md. Checker output identical before/after (ids mapped); tests 21/21.
- **Content phase, app v1 built** (see the App v1 line below). The design is decided (`project-overview.md`, `docs/architecture.md`, `docs/v1-scope.md`).
- **Built 2026-12-06 (lasting facts in long memory):** the lesson loop and `/lesson-loop` skill, the checker, the review pages, 11 tests, the 100-lesson curriculum, world files for the 5 arcs plus side stories.
- **L001 "Ciao eller buongiorno?" is done** (2026-12-06, Edvard happy). The lesson YAML stays `status: draft` until the native check.
- **L002 "Lei è tedesco?" is done** (2026-12-06). Giorgio and the mother say *tu*, Axel keeps *Lei*. The -o/-a special is trimmed, with the plural behind "Läs mer". 1 warn is kept (*Lei* 2× standalone; the teacher advised it).
- **L003 "Non capisco!" is done** (2026-12-06). 0 block, 3 warn kept (all from "Ho tempo!"); 79 words; coverage 94.9%. YAML stays status: draft until the native check.
- **Procedure review done (2026-12-06):** 6 panel members; merged into `proposals/procedure-review-2026-12-06.md` with decisions D1–D9 waiting for Edvard (D1 = pause after L006 for the 2-week test). Fixed now: accent grading back to the decided rule (L002-e06, L003-e06), the n-no-non wording, and side.yaml's answered questions.
- **L005 "Ho fame!" is done** (2026-12-06, "Yes, L005 done"). His step-6 edit "E Giulia? Lei ha fame!" made bare *e* a side word: 0 block, 1 warn kept (4 side words); 80 words; coverage 95.0%. Numbers 0–20 moved to L011 (bar, prices).
- **L006 "Basta, grazie!" is done** (2026-12-06). With it, L001–L006 are done (Edvard: "I am done with the 5 first lessons"). Checker: 0 block, 9 warn, all kept (L002 1, L003 3, L005 1, L006 4).
- **L008 "Un latte, per favore!" is done** (2026-12-07; Edvard moved on to L009). Checker 0 block, 5 warn, 88 words.
- **L009 "Vorrei riposare un po'" is done** (2026-12-08): the road to Verona; g-poss-intro; checker 0 block, 4 warn, 91 words.
- **L011 "Cento euro" (was L008) is done** (2026-12-09): q3–q7 applied (commit f9606e4); dessert d-soldi-mahmood; 92 words, 0 block, 11 warn.
- **L012 "Vado in Italia!" is done** (2026-12-09, commit 15a78ca). Alice = students arc; Luca = L001's Luca; Teresa = his nonna (mormor), 86, Trento, big suitcase.
- **L014 "Una pecora con la bandiera!" is done** (2026-12-10, Edvard). YAML status: draft until his native check. Checker 0 block, 11 warn (kept: the 15-word cap). Ends on his cliffhanger: Alice finds a letter.
- **L015 "Cara Alice!" at step 6** (2026-12-11): Edvard said yes to q1–q6, plus *addio* for "bye, king" and a petty Naples–Trento quarrel about the 1946 vote (Marta: *Anche Napoli ama il re!*; she withholds the sfogliatella from Trento; Luca: *Ah… anche Trento ama il re!*). *conoscere* replaced *incontrare*; *re* drilled, *lettera* and *addio* side words; L014 now "Slutet av maj"; curriculum functions and chunks moved one core slot (L020–L095). Checker 0 block, 12 warn, 190 words. Waiting for his feedback (§6).
- **Curriculum (2026-12-07):** L011 became a core lesson (the meeting), so 71 core + 29 filler; L009 is the road to Verona.
- **Procedure decisions updated 2026-12-08:** `proposals/procedure-decisions-2026-12-08.md` (D1 closed by the one-sitting test; D1′ = write L011 before or after testing L003–L009; D2–D9 with fresh facts). Waiting for Edvard's `Svar:` lines.
- **Clean-ups done 2026-12-08:** `scripts/lib/roles.mjs` is the one role-label list (build-pages.mjs uses it; review pages identical apart from timestamps; tests 18/18); v1-scope Go/stop rewritten for the one-sitting test.
- **Learner test view built (2026-12-07, second session):** `tools/learner-test/` + `scripts/build-learner.mjs` + `scripts/serve-learner.mjs`, `npm run learner` / `npm run serve:learner`. L001–L008 step by step, as on the phone, with tap glosses, TTS, answer checking, re-queue and a local log with "Kopiera". Tests 18/18. Smoke-tested in an isolated headless Chrome at 412 px: all 6 lessons finish, 0 JS errors. Run over USB (chrome://inspect port forwarding, 127.0.0.1:8767). Edvard tested L001–L002 on 2026-12-07/08; **L003–L009 he tests later** (restart the server then, to copy his results). Server stopped. Background: `proposals/phone-test-readiness-2026-12-06.md`.
- **Git:** Edvard pushed 749e8bd. Uncommitted since: L001 notes, a1.yaml, L001.md, roles.mjs, build-pages.mjs, v1-scope.md, memory, both procedure files.

- **App v1 (2026-12-10):** merged into main (7cec2b1); not pushed (Edvard pushes main himself). 45 app + 30 content-tool tests pass. Done today: colour tiers, note style, leech 8, Oxlint, FSRS weeks tests, hidden words + "Lägg till fler ord", verb grid, and the `*…*` marking of all content (559d5e6, 9a6b1c0) with story Swedish in dark grey. Languages postponed. Edvard OK'd the marking judgement calls (loanwords, names, Latin, themes stay plain). Main is pushed up to 9a6b1c0; later memory commits wait for his push. Open: the phone test via a GitHub Pages test site (weekend 12–13 Dec; built and committed on gh-pages in .web/, waiting for Edvard to check his plan and push, see todo.md), verb-grid content (todo.md "APP v1").

- **Grammar dojo merged into main (2026-12-11, Edvard: yes)**: commits 32a2658 (dojo), f4b8ba3 (Soldi lyrics out), then the name removed from app/index.html. main not pushed (Edvard does that). **Test site: gh-pages pushed to origin (15c8bb2) for the first time**; on GitHub, but not live until Edvard turns Pages on (todo "Phone test via GitHub Pages"). Next: L015 q1–q6.
- **Direction review finished (2026-12-11):** all 21 voted, nobody wants a change of direction; §10 of `proposals/direction-review-2026-12-10.md`. `proposals/pedagogics-2026-12-11.md`: Edvard answered P1–P4, all yes. He answers B1–B4, D1–D4, D6, F1, F3 later.
- **Fixes A2–A4, C1, C2 merged into main** (852ac43, 2026-12-11; 68 app + 38 content tests). **Test site updated 2026-12-11 evening** (Edvard said go): gh-pages f6d30ec = main 5bbf2d1, L001–L015, all checks green (80 app + 39 content tests). Pages needs a public repo on the free plan, so Edvard chose **biketoured/swetaly-app**: branch **site** in .web (83cdd5e, no-reply author, no history with gh-pages). Waiting for Edvard to create the empty repo and push (todo "Phone test via GitHub Pages"). Open question: the design mockup (Edvard wants "the most responsive and easy way for me to make edits").
- **C3 random old words, C6 Ledtråd, P2 preposition buttons merged into main** (b0ae1ee, 2026-12-11, Edvard: yes). 80 app + 39 content tests pass; Ledtråd checked in a headless browser at 390 px and 320 px/200%.

## Recent sessions
- 2026-12-05: vision, scoping, the panel (21 agents), repo reviews (approvals G1–G21, Q6–Q16 recorded), v1 scope, archived example L001.
- 2026-12-06: the phone test (speech recognition is matched strictly; .txt backups), Pizzeria Sorpresa archived, the lesson workflow, the curriculum, L001 and L002 done, L003 drafted, reviewed and at step 4.

## Open, waiting for Edvard (details in todo.md)
- D1′–D9 in proposals/procedure-decisions-2026-12-08.md. Edvard tests L003–L009 in the learner view.
- The reference exam for the A1 claim (CILS recommended).
- The world-file `open:` questions (needed by about L012).
- Older items: repo-review approvals R1–R11/Q1–Q5, the remaining panel sections 3–5, Swetaly vs Hippolangus, palette roles, go/stop criteria.
- **2026-12-12 phone test:** UI round 7d1d3b6; feedback rounds: content + titles (b06c596), phrase taps (44d3fd0), tap-to-know everywhere (e884fb8), dojo undo (0b063bd), three irregular verbs + L012 ids (61301f3), faccio in L005 (1343a02), core verbs slower (14dc230), CL on all lines + Ordagrant (67a44e3, 392bd0b). 92 app + 43 tool tests; checker 0 block, 64 warn. Next: Edvard answers the questions due after the app test.
