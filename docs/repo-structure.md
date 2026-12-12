# Repo structure

**As it is on 2026-12-12.** This replaces the proposal of 2026-12-05, which planned a single `src/` at the root. The app ended up in its own folder, `app/`, beside the content tools. Update this page when a folder is added, moved or deleted.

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
├─ memory/               MEMORY.md (index), short-memory.md (now), long-memory.md (lasting, append only), todo.md
├─ docs/                 how things work and what was decided:
│   ├─ architecture.md     technical design and rules
│   ├─ v1-scope.md         what v1 contains
│   ├─ app-build-plan.md   the app's build log and interpretations
│   ├─ content-model.md    the YAML formats
│   ├─ curriculum.md       the 100-lesson plan; lesson-workflow.md = the lesson loop
│   ├─ grammar-dojo.md     the grammar dojo
│   └─ renumbering-2026-12-08.md   old → new lesson numbers (older notes use the old ones)
├─ proposals/            panel reviews and proposals; decided ones say so at the top
├─ panel/charter.md      how the 21-member panel works
│
├─ content/              ← Edvard's workspace: YAML and Markdown only
│   ├─ words/            a1.yaml (every word: id, article, Swedish gloss, prompt), verb-examples.yaml
│   ├─ grammar/          one file per grammar point; `covers:` feeds the grammar dojo
│   ├─ lessons/          L001.yaml …: chapters, exercises, new words, dessert
│   ├─ drafts/           one work file per lesson (the lesson loop's steps, questions, native-check list)
│   ├─ world/            characters and story arcs
│   ├─ desserts/         fun facts, with sources
│   ├─ curriculum.yaml   the lesson slots
│   ├─ templates/        lesson-builder and work-file templates
│   └─ archive/          old examples; L001-example is the format example the lesson loop points to
│
├─ scripts/              content tools (Node, no build step)
│   ├─ check-content.mjs     the checker (rules in lib/rules.mjs, numbers in checker-config.mjs)
│   ├─ build-pages.mjs       review pages → build/pages/ ; serve-pages.mjs serves them
│   ├─ build-app-content.mjs YAML → app/public/content.json (a broken file stops the build, old content stays)
│   ├─ lib/                  content.mjs (load), compile.mjs, drills.mjs, prompts.mjs, roles.mjs, rules.mjs
│   └─ test/                 node --test; fixtures/ holds a tiny fake course
│
├─ app/                  the phone app: React + Vite + TypeScript PWA (app/README.md: install, run, test)
│   ├─ src/engine/       pure learning logic, no React, no browser: answer checking, FSRS, replay of the
│   │                    event log, queues, grammar pools, clues; every tunable number in config.ts
│   ├─ src/storage/      IndexedDB event log (db.ts) and backup/import
│   ├─ src/ui/           screens and shared widgets; style.css
│   ├─ src/content/      types of content.json, word lookup
│   ├─ src/locales/      sv.json, en.json (a test keeps them in step)
│   ├─ scripts/          check-licences.mjs, publish-web.mjs (builds the test site into .web/)
│   └─ public/           icon; content.json is generated, not committed
│
├─ tools/speech-test/    one-off phone capability test (2026-12-06); kept for when speech recognition returns
└─ .claude/              agents/ (the panel and personas), skills/lesson-loop/
```

**Not committed (in .gitignore):** `node_modules/`, `build/` (review pages), `.scratch/` (Claude's working files; `wordlists/` there holds licensed lists that must never be committed), `.web/` (the test-site branch `site`), `.claude/worktrees/` (parallel sessions).

## Rules that keep it tidy
1. **`app/src/engine` imports nothing from `ui` or `storage`, and nothing from React or the browser.** So the learning logic can be tested alone. Checked by hand today, not by the linter.
2. **Tests sit next to the file they test** (`answer.ts` + `answer.test.ts`). Screen tests are in `ui/ui.test.tsx`.
3. **Content is checked before every build:** `npm run check` in `app/` builds the content, type-checks, lints, tests and checks licences.
4. **A finished thing leaves the plan:** see `CLAUDE.md`.

## Deleted on 2026-12-12 (still in git history)
`HANDOFF.md` (superseded on 2026-12-05), the learner test view (`tools/learner-test/`, `scripts/build-learner.mjs`, `serve-learner.mjs`; the app replaced it), and four finished proposals: `L001-review`, `known-words-panel`, `phone-test-readiness-2026-12-06`, `grammar-dojo-plan-2026-12-10`.
