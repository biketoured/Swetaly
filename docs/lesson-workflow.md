# Lesson workflow: how lessons 1–100 are written (2026-12-06)

**Status:** in use. The seven steps are Edvard's (2026-12-21).

**Who does what:** Edvard decides what each lesson is about and has the last word on everything. Claude drafts, checks, asks and refines. Seven panel agents review each draft.

## The loop, one lesson at a time (Edvard's seven steps)
| Step | Who | What happens | Where it is written |
|---|---|---|---|
| 1. Preset | Claude | Words (owed-soon, candidate new words within the budget), grammar (the slot's point, alternatives), a light story suggestion (no arc plans). | work file §1 |
| 2. Arc and brief | Edvard | Which arc (one per chapter if two), and a short brief if he has one. | §2 |
| 3. Story threads | Claude | One or two threads per chapter with the ending and key lines sketched; early checks (dictionary, length, grammar order); questions, naturalness ones answered by the Italian teacher first. | §3 |
| 4. Changes | Edvard | Changes the threads, suggests lines, answers the questions. | §4, `Svar:` |
| 5. Full draft | Claude | The whole lesson (story, words, grammar, exercises, dessert), checker until no block, the **7 reviewers**, fixes, the remaining questions. | lesson YAML, §5 |
| 6. Final comments | Edvard | Reads the lesson page; comments and answers. | §6 |
| 7. Refine → done | Claude | Applies them, writes the word-for-word line (`cl`), adds the lesson's place to `content/map/stories.json` (the content build warns if it is missing), checker and pages again, status `done`. Status `draft` in the lesson file until Edvard's native check. | lesson YAML, §7 |

The step-by-step instructions for Claude are in `.claude/skills/lesson-loop/SKILL.md`.

One lesson is finished before the next starts, because each lesson's words decide what the next one may use.

## Files: everything for one lesson together, shared things collected
| File | What | Why |
|---|---|---|
| `content/drafts/L0NN.md` | **The work file:** the whole conversation about one lesson (preset → brief → threads → changes → draft and review → final comments → log). Made from `content/templates/lesson-workfile.md`. | One place per lesson; a new session or a colleague can resume cold. |
| `content/lessons/L0NN.yaml` | **The finished lesson**, read by the app. Grammar and dessert are referenced by ID. | The app's source. |
| `content/grammar/` | **All grammar** (points `g-`, specials `s-`, pronunciation `p-`), each with the lesson that introduces it. | Edvard: "all grammar in one place". |
| `content/desserts/` | **All desserts.** | "All desserts in one place". |
| `content/words/` | The dictionary. | One entry per word, reused by every lesson. |
| `content/world/` | One file per story arc: characters, places, how each character speaks, running gags. | Stories stay consistent across 100 lessons. |
| `docs/curriculum.md` | The plan for all 100 lessons. | Step 1 always starts from it. |

**How they connect:** by IDs. The page builder joins them, so Edvard reads one scroll page per lesson with its grammar and dessert included, plus a grammar book, a dessert page and a curriculum overview.

## The 7 reviewers (decided 2026-12-06)
- **Experts, every lesson:** Italian teacher, story editor, SLA researcher, devil's advocate.
- **Users:** Linnea (complete beginner) every lesson, plus two rotating personas.
- **Rotation**, fixed so nobody is forgotten: lesson *n* uses persona number (2n−1) and (2n) in this list, counted round (every persona every 5 lessons):
  1 Amira · 2 Bengt · 3 Elias · 4 Johan · 5 Jonas · 6 Karin · 7 Marco · 8 Oskar · 9 Peter · 10 Saga.
  Example: L001 → Amira + Bengt; L002 → Elias + Johan; L008 → Amira + Bengt again.
- Each reviewer gets the work file and answers in at most ~10 lines: **must fix / should fix / idea**. They are told that the checker already blocks untaught and misspelt words, so they don't report those. Claude merges the seven answers into §5 and acts on them; only real disagreements become questions for Edvard.
- **Cost:** 7 agent runs per lesson, ~700 for the course. If that proves too slow, the first thing to cut is the devil's advocate on easy lessons (Edvard decides).

## The checker (rules: `proposals/checker-rules.md`, pending approval)
Runs on every draft and prints **block / warn / report**:
- new drilled words: 10–15 from L012 (block above 15; 6–8 in L1–3, ≤ 10 to L011); extra (filler) lessons none (a block; unfamiliar words are side words, at most 6, and later lessons can't rely on them); new words used ≥ 2 times in their own story;
- no word used before the lesson that teaches it (except cognates, names, ≤ 3 glossed side words); in exercises, an untaught word the learner sees is a warn (`accept` lists and made-up wrong options are not checked);
- an exercise with `line:` that no longer matches its story line is a warn (`line-changed`);
- coverage, story length and line length for the lesson's block;
- at most 1 new grammar point;
- an **"owed words" list**: earlier words that should reappear in 2 of the next 7 lessons (was 5), each with the lesson it is due by, and an **"owed-soon" list**: the ones due within the next 4 lessons. Claude shows Edvard the owed-soon list before each lesson. **Owed words are never forced into a story** (Edvard, 2026-12-10: "Let's not force words to be in the story. IT REMOVES the AUTHENTICITY of the stories nad a smart user can see the algorithm instead of an actual story."): a word comes back only where the story calls for it; otherwise the recycling warn is kept and the dojo carries the word.

**How it fails:** a broken file or unknown ID stops it with the file and line named. A **block** means the lesson can't be marked done; a **warn** must be answered in the log ("kept because …"). It catches unknown words and misspellings, **not** gender or agreement errors: the native check still has to.

## Resuming in a new session
Say "continue the lesson workflow". Claude reads `memory/short-memory.md`, `docs/curriculum.md` and the newest work file in `content/drafts/`, and picks up at the step recorded in that file's status line.

## What can go wrong
| Risk | Guard |
|---|---|
| Difficulty drifts over 100 lessons | Curriculum slot + checker, every lesson |
| A word is taught but never seen again | Checker rules 2b–2d ("owed words") |
| Story continuity breaks across arcs | `content/world/` files, read by Claude and the story editor before each draft |
| AI Italian errors pass review | All reviewers are AI; status stays `draft` until Edvard's native check |
| Work lost between sessions | Everything is in the work file, and committed after each step |
| Edvard edits a file mid-step | Claude re-reads the work file before every step and never overwrites his text |
