# Repo structure

Update this page when a folder or main file is added, moved or deleted.

## Three kinds of files, kept apart

| Kind | Who edits it | Where |
|---|---|---|
| **Plan, decisions, memory** | Edvard + Claude | `project-overview.md`, `docs/`, `proposals/`, `panel/`, `memory/`, `CLAUDE.md` |
| **Content** (Italian, glosses, stories) | Edvard + native reviewers; no code knowledge needed | `content/` |
| **Code** | Claude + a future colleague | `app/` (the app), `scripts/` (content tools), `tools/` |

Content never lives inside code, and code holds no Italian sentences. Edvard can write lessons without touching code, and a developer can change code without touching lessons.

## The tree

```text
Hippolangus/
├─ CLAUDE.md             rules every Claude session follows (keep memory and the to-do list current)
├─ project-overview.md   the product plan
├─ package.json          content tools: npm run check:content, pages, serve:pages, test
│
├─ memory/               MEMORY.md (index), short-memory.md (now), long-memory.md (current facts and rules), todo.md (open tasks)
├─ docs/                 how things work and what was decided:
│   ├─ architecture.md     technical design and rules
│   ├─ v1-scope.md         what v1 contains
│   ├─ app-build-plan.md   how the app works: engine and grading rules
│   ├─ content-model.md    the YAML formats
│   ├─ curriculum.md       the 100-lesson plan; lesson-workflow.md = the lesson loop
│   └─ grammar-dojo.md     the grammar dojo
├─ proposals/            panel reviews and proposals; decided ones say so at the top
├─ panel/charter.md      how the 21-member panel works
│
├─ content/              ← Edvard's workspace: YAML and Markdown only
│   ├─ words/            a1.yaml (every word: id, article, Swedish gloss, prompt), verb-examples.yaml, adjective-examples.yaml (Edvard's sentences for the grammar dojo)
│   ├─ grammar/          one file per grammar point; `covers:` feeds the grammar dojo
│   ├─ lessons/          L001.yaml …: chapters, exercises, new words, dessert
│   ├─ uttal/            the Uttalsdojo: one sound lesson per file (U01-ci.yaml …; plan in proposals/italian-sounds.md)
│   ├─ drafts/           one work file per lesson (the lesson loop's steps, questions, native-check list)
│   ├─ world/            characters and story arcs
│   ├─ desserts/         fun facts, with sources
│   ├─ curriculum.yaml   the lesson slots
│   ├─ checks-pending.md native-check and fact-check list (for the check at about L020)
│   ├─ templates/        lesson-builder and work-file templates
│   └─ archive/          old examples; L001-example is the format example the lesson loop points to
│
├─ scripts/              content tools (Node, no build step)
│   ├─ check-content.mjs     the checker (rules in lib/rules.mjs, numbers in checker-config.mjs)
│   ├─ build-pages.mjs       review pages → build/pages/ ; serve-pages.mjs serves them
│   ├─ build-app-content.mjs YAML → app/public/content.json (a broken file stops the build, old content stays)
│   ├─ lib/                  content.mjs (load), compile.mjs, drills.mjs, skeletons.mjs (empty verb-example rows), prompts.mjs, roles.mjs, rules.mjs
│   └─ test/                 node --test; fixtures/ holds a tiny fake course
│
├─ app/                  the phone app: React + Vite + TypeScript PWA (app/README.md: install, run, test)
│   ├─ src/engine/       pure learning logic, no React, no browser: answer checking, FSRS, replay of the
│   │                    event log, queues, grammar pools, clues, Uttal scores; every tunable number in config.ts
│   ├─ src/storage/      IndexedDB event log (db.ts) and backup/import
│   ├─ src/ui/           screens and shared widgets; style.css; painting.ts (the main page painting); book.ts (the book round a lesson); marks.tsx (hand-drawn answer marks); fonts/ (EB Garamond, latin)
│   ├─ public/paintings/ 480×270 samples of Edvard's photos for the main page; public/fonts/ = the font's OFL licence text
│   ├─ src/content/      types of content.json, word lookup
│   ├─ src/locales/      sv.json, en.json (a test keeps them in step)
│   ├─ scripts/          check-licences.mjs, publish-web.mjs (builds the test site into .web/)
│   └─ public/           icon; content.json is generated, not committed
│
├─ tools/palette/        palette picker, open in a browser: research.html = the research rule (OKLCH, contrast and colour-blindness checks); index.html = the old golden-angle rule
├─ tools/home-mockup/    main page with dot paintings of Edvard's photos, open index.html in a browser; dots.js paints, paintings/ = 480×270 samples (no originals), build.mjs embeds them in paintings.js
├─ tools/story-mockup/   lesson 1 in the earlier and current story layout, in every colour theme; build.mjs writes index.html from app/public/content.json and app/src/ui/style.css
├─ tools/end-mockup/     the lesson-end screen on the back of the book cover (score, skills web, words as pizza charts with pizza.png, reading share; sample numbers; dark night-theme covers in their own colour), the turn of the book and the note on leaving the word dojo, in every colour theme; build.mjs writes index.html from content.json and style.css
├─ tools/anim-mockup/    animation samples as one HTML file to double-click: hand-drawn answer marks and paper card motion (copied from AnimSamples.tsx), plus flow.mjs: the lesson as a book, the painting painting itself in, screen changes, small polish (all now built in the app); build.mjs writes index.html with style.css, the font and one painting embedded
├─ tools/speech-test/    one-off phone capability test; kept for when speech recognition returns
└─ .claude/              agents/ (the panel and personas), skills/: lesson-loop/ (ours), accessibility/, performance/, web-quality-audit/ (copied from addyosmani/web-quality-skills, MIT; SOURCE.md in each)
```

**Not committed (in .gitignore):** `node_modules/`, `build/` (review pages), `.scratch/` (Claude's working files; `wordlists/` there holds licensed lists that must never be committed), `.web/` (the test-site branch `site`), `.claude/worktrees/` (parallel sessions).

## Rules that keep it tidy
1. **`app/src/engine` imports nothing from `ui` or `storage`, and nothing from React or the browser.** So the learning logic can be tested alone. Checked by hand today, not by the linter.
2. **Tests sit next to the file they test** (`answer.ts` + `answer.test.ts`). Screen tests are in `ui/ui.test.tsx`.
3. **Content is checked before every build:** `npm run check` in `app/` builds the content, type-checks, lints, tests and checks licences.
4. **A finished thing leaves the plan:** see `CLAUDE.md`.
