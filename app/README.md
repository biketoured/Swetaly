# Hippolangus v1 app

An offline web app (PWA) for learning Italian from Swedish: lessons, a word list (Ordlista) and the dojo.
The plan, every decision and the progress log are in `docs/app-build-plan.md`.

## Run it
Node.js 22 or newer must be installed. On Edvard's computer it is in `C:\Program Files\nodejs`, which isn't on PATH, so add it in each new terminal:
```powershell
$env:Path = "C:\Program Files\nodejs;" + $env:Path
```

| Task | Command (from `app/`) |
|---|---|
| Install, the first time | `npm install` |
| Develop in the browser, http://127.0.0.1:5173 | `npm run dev` |
| Everything that must pass before a commit | `npm run check` (content build + type check + lint + tests + licences) |
| Only the linter | `npm run lint` (Oxlint; rules in `.oxlintrc.json`) |
| Build the installable app into `app/dist/` | `npm run build` |
| Serve the built app for the phone | `npm run phone` (see below) |

## On the phone, over USB (free, private)
1. Run `npm run phone` on the computer. It serves the built app at `127.0.0.1:4173`.
2. Connect the phone with USB, with USB debugging switched on (Android developer options).
3. On the computer, open `chrome://inspect/#devices` in Chrome or Edge. Under **Port forwarding**, add `4173` → `localhost:4173` and tick "Enable port forwarding".
4. On the phone, open Chrome and go to `http://localhost:4173`. Then choose "Add to home screen" or "Install app".

`localhost` counts as a secure address, so installing and offline use both work. After the first load, the app works offline without the computer. Updates reach the phone the next time it is connected and the app is opened. The app then offers "Uppdatera nu" on the Lektioner screen, never in the middle of a lesson.

## How it fits together
- **Content** is written as YAML in `content/` (by Edvard and the Lesson Builder session). `scripts/build-app-content.mjs` compiles it to `app/public/content.json`, which is generated and not committed. A broken file stops the build with the file named, and the old JSON stays.
- **Engine** (`src/engine/`) is pure TypeScript with no screens. It holds:
  - the event types;
  - the only wrapper around ts-fsrs (`fsrs.ts`);
  - the replay of the log into learner state (`state.ts`);
  - the word levels (`levels.ts`);
  - what to practise next (`queues.ts`);
  - grading (`grade.ts`);
  - answer checking (`answer.ts`);
  - all tunable numbers (`config.ts`).
- **Storage** (`src/storage/`) holds the IndexedDB event log (append-only; the master record), settings, and backup/import. Import merges by event id, so nothing is ever deleted.
- **Screens** (`src/ui/`) are React. `AppContext.tsx` is the only bridge to storage.
- **Texts** live in `src/locales/sv.json` and `en.json`. A test fails if a key is missing in either file.

## Linter
Oxlint (MIT), not ESLint: typescript-eslint supports TypeScript only up to 6.0 and the app uses 7 (checked 2026-12-10). `npm run lint` fails on any warning. Rules switched off in `.oxlintrc.json`, and why:
- `jsx-a11y/prefer-tag-over-role`: `role="status"`, `"dialog"` and `"progressbar"` on a `div` are valid ARIA; the native `<output>`, `<dialog>` and `<progress>` behave and look different.
- `react/exhaustive-effect-dependencies`, `react/memo-dependencies`: duplicates of `react-hooks/exhaustive-deps`, which stays on.
- Single lines are excused with `// eslint-disable-next-line <rule>` and a comment saying why.

## How it fails, and who finds out
- **IndexedDB refused** (private mode, or storage blocked): the app runs in memory and Settings shows a red warning to make a backup.
- **`content.json` missing or broken:** the start screen says so; the learner's history stays on the phone.
- **Storage cleared by the phone:** progress lives on the phone only. Use "Gör backup nu" in Settings; the date of the last backup is shown there.
- **A scheduler rule changes:** the log is replayed, so the new rule applies to the whole history.
