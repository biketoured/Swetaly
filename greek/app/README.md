# The Greek app

An offline web app (React, Vite, TypeScript). What it does differently from the Italian one is in `../README.md`; how the shared parts work is in `../../docs/app-build-plan.md`.

## Run it
Node.js 22 or newer must be installed. On Edvard's computer it is in `C:\Program Files\nodejs`, which isn't on PATH, so add it in each new terminal:
```powershell
$env:Path = "C:\Program Files\nodejs;" + $env:Path
```

| Task | Command (in `greek/app/`) |
|---|---|
| Install, the first time | `npm install` here, and once in `greek/` |
| See it in the browser, http://127.0.0.1:5174 | `npm run dev` |
| Everything that must pass before a commit | `npm run check` (content, types, lint, tests, licences, colours) |
| Build the installable app into `dist/` | `npm run build` |
| Serve the built app to the phone over USB | `npm run phone` (below) |
| Look at every screen at once, change colours | `npm run dev`, then `#/design` |

## On the phone, over USB (nothing is published)
The computer's half is tested; the phone's half isn't yet. A work laptop may block USB debugging.

1. `npm run phone` serves the built app at `127.0.0.1:4174`, on this computer only.
2. Connect the phone with USB, with USB debugging switched on (Android developer options).
3. On the computer, open `chrome://inspect/#devices`. Under **Port forwarding**, add `4174` → `localhost:4174` and tick "Enable port forwarding".
4. On the phone, open `http://localhost:4174` in Chrome and choose "Install app".

After that it works offline. A new version reaches the phone the next time it is connected and the app is opened.

**Needed on the phone:** the Greek keyboard, and a Greek voice (Android: Settings, search for "text-to-speech", install Greek). Without the voice the app says so in Inställningar.

## Tests
- `src/ui/ui.test.tsx` and the other screen tests run on the small course in `scripts/test/fixtures/mini`.
- `src/ui/lessons.test.tsx` plays every real lesson to its end, with all answers right.
- Tests sit next to the file they test.

## How it fails, and who finds out
- **Storage refused** (private mode): the app runs in memory, and Inställningar warns in red.
- **`content.json` missing or broken:** the start page says so. The history stays on the phone.
- **The phone clears its storage:** the progress is gone unless there is a backup (Inställningar, "Gör backup nu").
- **No Greek voice on the phone:** the app is silent or reads with the wrong voice. Inställningar says which voice it uses.
