---
name: lesson-loop
description: Run the Hippolangus lesson-writing loop (preset → Edvard's arc and brief → story threads + questions → Edvard's changes → full draft + checker + 7 reviewers → Edvard's final comments → refined, done) for the next lesson, or continue the step a lesson's work file is at. Use when Edvard says "next lesson", "continue the lesson workflow", "/lesson-loop" or names a lesson (L009).
---

# Lesson loop

The process is defined in `docs/lesson-workflow.md`; the curriculum in `docs/curriculum.md` and `content/curriculum.yaml`; the checker rules in `proposals/checker-rules.md` and `scripts/checker-config.mjs`. Read those first in a new session, plus `memory/short-memory.md`.

## 0. Find where we are
- **Numbering (2026-12-08):** a lesson's number is its place in the course. Core lessons are `L0NN`, fillers/extras `E0NN` (E004, E007 …) (old → new: L004→L005, L005→L006, L006→L008, L007→L009, L008→L011). Work files before that date name lessons by their new numbers, except in Edvard's quoted words.
- The current lesson is the work file (`content/drafts/L0NN.md` or `E0NN.md`) with the highest number whose status line is not `done`. If there is none, the next lesson is the first **core** slot (`kind: core`) without a file in `content/lessons/`. Fillers (E) are written later, only when Edvard asks for one.
- Re-read the work file before every step. Edvard edits it betwee## Step 1 (Claude): preset
1. Copy `content/templates/lesson-workfile.md` to `content/drafts/L0NN.md`.
2. §1 **Words:** run `npm run check:content` and copy the **owed-soon** line (words due within the next 4 lessons, by lesson). Suggest candidate new words that fit the budget: **10–15 new words from L012** (6–8 in L1–3, ≤ 10 to L011), **none in an extra (E) lesson**, where every unfamiliar word is a side word, at most 6 (Edvard, 2026-12-24). Mark which owed words a story could reuse naturally. **Never force an owed word into a story** (Edvard, 2026-12-10: it "REMOVES the AUTHENTICITY of the stories").
3. §1 **Grammar:** the slot's point from `content/curriculum.yaml`, and one or two alternatives the order allows if they fit better. The slot's `arc`, `theme` and `functions` are old suggestions: ignore them. Edvard picks the arc (2026-12-20).
4. §1 **A light suggestion:** one or two lines of story idea that would fit these words and grammar. No arc plans: the arc is his choice ("creativity decides which story comes next").
5. Status → `step 2 (waiting for Edvard's arc and brief)`. Commit. Tell Edvard in a few lines.

## Step 2 (Edvard): arc and brief
He picks the arc (or two, one per chapter) and gives a short brief if he has one. Quote his words into §2 if he answered in chat.

## Step 3 (Claude): story threads, questions, early checks
1. §3: one or two **story threads**: per chapter, what happens in 3–6 bullets, the ending or cliffhanger, the key Italian lines sketched, and where each new and owed word falls. Narration in Swedish; from L032 a few short Italian lines mixed in, for small things without detail (Edvard's trial). L1–11 stand-alone and light.
2. **Early checks**, before Edvard reads it: every word in the sketched lines is in the dictionary or listed as new/known/side (`linkLine` via a quick `.scratch` script, or a first lesson YAML run through `npm run check:content -- --lesson L0NN`); the word count against the block's length; the grammar point's order. Report what you ran.
3. **Questions** in §3 (numbered, options and a recommendation, an empty `Svar:` line under each). A question about whether Italian is natural goes to `panel-italian-teacher` first; put its ranked options in the question. Before offering an option, check what it does to the checker (e.g. it removes a new word's only use).
4. Status → `step 4 (waiting for Edvard's changes)`. Commit. Tell Edvard the threads in short and the most important question.

## Step 4 (Edvard): changes and answers
He changes the threads, suggests lines, answers under `Svar:` (or in chat: quote him). Once the outline and the ending are agreed, the whole story is written at once (Edvard, 2026-12-20).

## Step 5 (Claude): full draft, checks, panel
1. Write the lesson as YAML in `content/lessons/L0NN.yaml` (format: `content/README.md`, example: `content/archive/L001-example/L001-al-bar.yaml`; add `kind`, `arc`, `side_words`, `scene`), inside the slot: the word budget above, ≤ 1 new grammar point, lines short (the block table in `scripts/checker-config.mjs`). Also `previously: [line ids]`: up to three lines from earlier lessons that set this one up (narration counts and matters most; about 45 words, read in under 20 s; usually the end of the same arc's last lesson); and, when the story ends on a hook, `ending: [line ids]`: its last lines, shown after the dessert. Add new dictionary entries to `content/words/`, the grammar point to `content/grammar/`, the dessert to `content/desserts/`, characters and places to `content/world/<arc>.yaml`. In every Swedish explanation text (meanings, notes, titles, feedback, hints, desserts) mark Italian words `*…*`: `*Sono* = jag är.` Not in the story, themes or prompts (docs/content-model.md P7).
2. **Exercises built on a story line** (gap, translate, speak, dictation) get `line: <line id>`. The checker then warns (`line-changed`) when the line is cut or reworded and the exercise is not. It also warns (`exercise-untaught`) for an untaught word the learner sees in an exercise.
3. Run `npm run check:content -- --lesson L0NN` until there is **no block**. Every remaining warn is fixed or gets a log line ("kept because …"). Run `npm run pages` and put the checker summary in §5.
4. **Review by 7 agents, in parallel, in the background:** `panel-italian-teacher`, `panel-story-editor`, `panel-sla-researcher`, `panel-devils-advocate`, `persona-linnea`, plus two rotating personas: for lesson n, numbers (2n−1) and (2n) counted round in this list: 1 amira, 2 bengt, 3 elias, 4 johan, 5 jonas, 6 karin, 7 marco, 8 oskar, 9 peter, 10 saga (L001 → amira, bengt; L002 → elias, johan; L008 → amira, bengt).
   Prompt for each: *"Review lesson L0NN of the Hippolangus course. Read content/drafts/L0NN.md (work file), content/lessons/L0NN.yaml and the previous lesson's YAML. You may read build/pages/L0NN.html. The checker has already run (summary in the work file §5): it blocks untaught and misspelt words in the story, so do not report a word as untaught or unknown. Answer in at most 10 lines, in English, as: MUST FIX / SHOULD FIX / IDEA, each with a one-line reason. Stay in your role. Do not edit any files."*
5. Merge the seven answers into §5 (who said what, and what Claude did; what was checked and not changed). Fix what can be settled by search or common sense. Only real choices and disagreements become questions, with the same rules as step 3.3.
6. Status → `step 6 (waiting for Edvard's final comments)`. Commit. Tell Edvard what changed after the panel, how many questions, and the most important one.

## Step 6 (Edvard): final comments and answers
He reads the lesson page (`build/pages/L0NN.html`) and writes his comments in §6 or in chat.

## Step 7 (Claude): refine → done
1. Apply the comments and answers; log every change with its reason in §7. When a line is cut or reworded, check the exercises, feedback texts and notes that name it (the checker's `line-changed` catches exercises with `line:`).
2. As the last building step (Edvard, 2026-12-12), write `cl:` on every story line that lacks it or whose Italian changed, after `sv:`: the word-for-word Swedish (CL) in Italian word order. Rules: one Swedish chunk per Italian word, several Swedish words for one Italian word joined with a hyphen (*sono* "jag-är", *vorrei* "jag-skulle-vilja", but "Jag är" when *io* is said); the literal meaning where it teaches something (*Come stai?* "Hur står-du?", *Mi chiamo* "Mig jag-kallar", *tra* "mellan", *per favore* "för gunst", *Perché no?* "Varför nej?"); il/la + noun as the Swedish definite form ("hunden"), but article + possessive kept ("den min fest"); polite *Lei* as "Ni"; adjectives after the noun stay after ("fåren svenska"). Match the CL already written in earlier lessons. The checker warns (rule `cl`) for a line without it. Edvard edits the CL by hand afterwards.
3. Re-run the checker (no block allowed) and pages. The lesson YAML keeps `status: draft` (it becomes `checked` only after Edvard's native check). If a comment needs Edvard's OK on how it was solved, ask before marking done; otherwise status line → `done`. Update `memory/short-memory.md`, commit, and tell Edvard what changed. Offer the next lesson's preset (step 1).

 Re-run checker (no block allowed) and pages, set the lesson YAML `status: draft` (it becomes `checked` only after Edvard's native check), status line → `done`, update `memory/short-memory.md`, commit, and propose the next lesson's idea (step 1 for L0NN+1).

## Rules that always apply
- Never edit outside `c:\Ego\Hippolangus`. Temporary files go to `.scratch/`.
- Before committing, scan the staged files for the Windows user name and for `AppData` paths (the exact command is in Edvard's global instructions); such paths must never enter the repo.
- Commit messages end with the Co-Authored-By line from the session instructions. Edvard pushes himself.
- All Italian is AI-written until a native check: never claim it is correct, say "needs native check".
