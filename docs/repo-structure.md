# Repo structure (proposal, 2026-12-05)

**Status:** proposal; nothing has been moved or created yet.

**Reference:** Bulletproof React, the most widely used guide to structuring React apps (MIT license, `docs/project-structure.md`). It is adapted to this project's architecture rules in `architecture.md` §2.

## Principle: three kinds of files, kept apart

| Kind | Who edits it | Where |
|---|---|---|
| **Plan and decisions** | Edvard + Claude | `project-overview.md`, `docs/`, `proposals/`, `panel/`, `memory/` |
| **Content** (Italian, glosses, stories) | Edvard + native reviewers; no code knowledge needed | `content/` |
| **Code** | Claude + a future colleague | `src/`, `scripts/`, `tests/` |

Content never lives inside code, and code never contains Italian sentences. Edvard can then write lessons without touching code, and a developer can change code without touching lessons.

## The tree

```text
Hippolangus/
├─ README.md            install, run, test: the handover criterion (architecture §10)
├─ CLAUDE.md            rules the AI assistant must never break (G13)
├─ package.json  vite.config.ts  tsconfig.json  eslint.config.js
├─ project-overview.md  the product plan (stays at root; 20+ files refer to it)
├─ docs/                architecture.md, repo-structure.md
├─ proposals/  panel/  memory/      as today
├─ .claude/agents/      the 21 panel agents, as today
│
├─ content/             ← Edvard's workspace: YAML only
│   ├─ words/           a1.yaml: every word, permanent ID, article, gloss sv (en empty)
│   ├─ grammar/         one file per grammar point: rule, table, contrast/trap notes per UL
│   ├─ lessons/         L001-al-bar.yaml …: theme, chapters, exercises, ET, dessert
│   ├─ world/           characters, running gags, tu/Lei table (G19)
│   ├─ desserts/        fun facts and quotes, with source + licenseStatus
│   └─ corrections/     native-speaker fixes, keyed by ID; always win (G5)
│
├─ scripts/             build-content (YAML → JSON), validate-content, check
│
├─ src/
│   ├─ core/            pure TypeScript, no React, no browser:
│   │                   scheduler (ts-fsrs wrapper), answer checker, session builder,
│   │                   word groups, log → state replay, config.ts (all tunables)
│   ├─ data/            IndexedDB repositories, event log, backup/export, migrations
│   ├─ features/        one folder per screen area:
│   │   ├─ today/       ├─ lesson/  (story reader + exercises)
│   │   ├─ vocab-round/ ├─ your-words/
│   │   └─ settings/
│   ├─ components/      shared UI: button, grade bar, flag box, icons
│   ├─ speech/          TTS + speech recognition wrappers (optional, rule 5)
│   ├─ i18n/            sv.json, en.json, setup (rule 9)
│   ├─ styles/          tokens.css (the palette), base styles
│   ├─ generated/       content JSON built by scripts/ (not committed)
│   └─ app/             app shell, routes, providers
│
├─ tests/e2e/           whole-app browser tests
├─ tools/              small standalone helpers, e.g. speech-test/ (phone capability test)
└─ public/              app icon, manifest
```

## Rules that keep it tidy, checked by the linter

1. **Imports flow one way:** `core` ← `data` ← `features` ← `app`.
   - `core` imports nothing from the rest, so the learning engine can be tested on its own and survives a future switch to a native app.
   - `components`, `i18n` and `styles` are shared and may be used by anything.
2. **Features never import each other.** They are combined in `app/`.
3. Enforced with the ESLint rule `import/no-restricted-paths`, as Bulletproof React does. Breaking a rule fails `npm run check`.
4. **No index ("barrel") files;** import the file directly. Bulletproof React no longer recommends barrel files: they can stop Vite from dropping unused code.
5. **Unit tests sit next to the file they test** (`answer-check.ts` + `answer-check.test.ts`). Whole-app tests go in `tests/e2e/`.
6. **Content is validated before every build.** A broken lesson stops the build instead of reaching the phone.

## Why this shape
- Two of our architecture rules require it.
  - Rule 4: answer checking is a pure function.
  - Rule 2: exercises don't schedule.
  - The `core/` folder makes both physical, not just good intentions.
- The `content/` folder is the part that grows to 50 lessons. Keeping it free of code makes the content bottleneck cheaper.
- One repo for content and code means a content version and the code that reads it are always committed together.
