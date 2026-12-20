---
name: lesson-loop
description: Run the Hippolangus lesson-writing loop (idea → Edvard's wishes → draft + checker + 7 reviewers → questions → refined draft → feedback → done) for the next lesson, or continue the step a lesson's work file is at. Use when Edvard says "next lesson", "continue the lesson workflow", "/lesson-loop" or names a lesson (L009).
---

# Lesson loop

The process is defined in `docs/lesson-workflow.md`; the curriculum in `docs/curriculum.md` and `content/curriculum.yaml`; the checker rules in `proposals/checker-rules.md` and `scripts/checker-config.mjs`. Read those first in a new session, plus `memory/short-memory.md`.

## 0. Find where we are
- **Numbering (2026-12-08):** a lesson's number is its place in the course. Core lessons are `L0NN`, fillers/extras `E0NN` (E004, E007 …) (old → new: L004→L005, L005→L006, L006→L008, L007→L009, L008→L011). Work files before that date name lessons by their new numbers, except in Edvard's quoted words.
- The current lesson is the work file (`content/drafts/L0NN.md` or `E0NN.md`) with the highest number whose status line is not `done`. If there is none, the next lesson is the first **core** slot (`kind: core`) without a file in `content/lessons/`. Fillers (E) are written later, only when Edvard asks for one.
- Re-read the work file before every step. Edvard edits it between steps; never overwrite his text (§2, §5 "Svar:", §6).

## Step 1: idea
1. Copy `content/templates/lesson-workfile.md` to `content/drafts/L0NN.md`.
2. Fill §1 from the curriculum slot (kind, grammar, functions, word budget; the arc is Edvard's choice, so ask him which story, 2026-12-20) and run `npm run check:content -- --no-report` to get the **owed words** (words that should reappear in 2 of the 7 lessons after the one that taught them). Copy the **owed-soon** line (words due within the next 4 lessons, by lesson) into §1 and show it to Edvard before the lesson starts (Edvard, 2026-12-10).
3. Propose ONE simple idea (3 lines): situation, the joke or small twist, which owed words it naturally reuses. **Never force an owed word into a story** (Edvard, 2026-12-10: it "REMOVES the AUTHENTICITY of the stories"); if the story does not call for it, leave it out and keep the warn. In L1–11: stand-alone and light. Narration in Swedish up to L030 (Edvard, 2026-12-09).
4. Status → `step 2 (waiting for Edvard's wishes)`. Commit. Tell Edvard in 3–5 lines.

## Step 3: draft
1. Once the outline (and the ending) is agreed, write the whole story at once; no need to wait for example lines (Edvard, 2026-12-20). Write it to Edvard's wishes, inside the slot: ≤ the slot's new words, ≤ 1 new grammar point, Italian narration only from L031 (the checker block table), lines short (see the block table in `scripts/checker-config.mjs`).
2. Write the lesson as YAML in `content/lessons/L0NN.yaml` (format: `content/README.md`, example: `content/archive/L001-example/L001-al-bar.yaml`; add `kind`, `arc`, `side_words`, `scene`). Also: `previously: [line ids]`: up to three lines from earlier lessons that set up this one, narration and dialogue both count and narration matters most (three is a guide; one or two can be enough; about 45 words), read aloud at the start ("Tidigare…", under 20 s, about 30 words; usually the end of the same arc's last lesson); and, when the story ends on a hook, `ending: [line ids]`: its last lines, moved to the screen after the dessert. Name both in §3 so Edvard can change them at steps 4 and 6. Add new dictionary entries to `content/words/`, the grammar point to `content/grammar/`, the dessert to `content/desserts/`, characters/places to `content/world/<arc>.yaml`. In every Swedish explanation text (meanings, notes, titles, feedback, hints, desserts) mark Italian words `*…*`: `*Sono* = jag är.` Not in the story, themes or prompts (docs/content-model.md P7).
3. Run `npm run check:content -- --lesson L0NN` until there is **no block**. Every remaining warn gets a line in the work file log ("kept because …") or is fixed.
4. Run `npm run pages` and paste the checker summary into §3.
5. **Review by 7 agents, in parallel, in the background:** `panel-italian-teacher`, `panel-story-editor`, `panel-sla-researcher`, `panel-devils-advocate`, `persona-linnea`, plus two rotating personas: for lesson n, numbers (2n−1) and (2n) counted round in this list: 1 amira, 2 bengt, 3 elias, 4 johan, 5 jonas, 6 karin, 7 marco, 8 oskar, 9 peter, 10 saga (L001 → amira, bengt; L002 → elias, johan; L008 → amira, bengt).
   Prompt for each: *"Review lesson L0NN of the Hippolangus course. Read content/drafts/L0NN.md (work file), content/lessons/L0NN.yaml and the previous lesson's YAML. You may read build/pages/L0NN.html. Answer in at most 10 lines, in English, as: MUST FIX / SHOULD FIX / IDEA, each with a one-line reason. Stay in your role. Do not edit any files."*
6. Merge the seven answers into §4 (who said what, and what Claude did). Fix what can be solved by search or common sense. Only real choices and disagreements become questions.
7. §5: numbered questions, each with options and a recommendation, an empty `Svar:` line under each. Status → `step 4 (waiting for answers)`. Commit. Tell Edvard how many questions and the most important one.

## Step 5: refine
Apply the answers. Update the draft in place; log every change with its reason in §7. Re-run checker and pages. Status → `step 6 (waiting for feedback)`. Commit.

## Step 6 → done
Apply Edvard's feedback. Then, as the last building step (Edvard, 2026-12-12), write `cl:` on every story line, after `sv:`: the word-for-word Swedish (CL) in Italian word order. Rules: one Swedish chunk per Italian word, several Swedish words for one Italian word joined with a hyphen (*sono* "jag-är", *vorrei* "jag-skulle-vilja", but "Jag är" when *io* is said); the literal meaning where it teaches something (*Come stai?* "Hur står-du?", *Mi chiamo* "Mig jag-kallar", *tra* "mellan", *per favore* "för gunst", *Perché no?* "Varför nej?"); il/la + noun as the Swedish definite form ("hunden"), but article + possessive kept ("den min fest"); polite *Lei* as "Ni"; adjectives after the noun stay after ("fåren svenska"). Match the CL already written in earlier lessons. The checker warns (rule `cl`) for a line without it. Edvard edits the CL by hand afterwards. Re-run checker (no block allowed) and pages, set the lesson YAML `status: draft` (it becomes `checked` only after Edvard's native check), status line → `done`, update `memory/short-memory.md`, commit, and propose the next lesson's idea (step 1 for L0NN+1).

## Rules that always apply
- Never edit outside `c:\Ego\Hippolangus`. Temporary files go to `.scratch/`.
- Before committing, scan the staged files for the Windows user name and for `AppData` paths (the exact command is in Edvard's global instructions); such paths must never enter the repo.
- Commit messages end with the Co-Authored-By line from the session instructions. Edvard pushes himself.
- All Italian is AI-written until a native check: never claim it is correct, say "needs native check".
