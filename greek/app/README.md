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
| Check, build and commit the web page, ready to push | `npm run web` (below) |
| Serve the built app to the phone over USB | `npm run phone` (below) |
| Look at every screen at once, change colours | `npm run dev`, then `#/design` |

## On the phone, from the web
The page is https://biketoured.github.io/hellenized/. Its public repo, **biketoured/hellenized**, holds only the built app. The page asks search engines not to list it, but anyone with the address can open it.

**The first time**
1. On github.com, create a new repository: name `hellenized`, **Public**, and nothing else ticked (no README, no .gitignore, no licence).
2. Push what `npm run web` has built: `git -C C:/Ego/Hippolangus/greek/.web push -u origin main`
3. In the new repo, open Settings, then Pages. Source: "Deploy from a branch". Branch: `main` and `/ (root)`, then Save. Leave "Custom domain" empty. The page is up after a few minutes. Still 404? The repo's Actions tab should show a run called "pages build and deployment"; if there is none, Source and Branch weren't saved.
4. On the phone, open the address in Chrome and choose "Install app" (or "Add to home screen") in the menu.

**A new version:** `npm run web` here, then the same push. The phone finds it the next time the app is opened with a connection, and the start page then shows "En ny version av appen finns." with the button "Uppdatera nu". The progress is kept.

`npm run web` never pushes. It first runs every check and the content checker, and it stops if the built app holds a name, a mail address or a path from this computer (`scripts/publish-web.mjs`).

**Needed on the phone:** the Greek keyboard, and a Greek voice (Android: Settings, search for "text-to-speech", install Greek). Without the voice the app says so in Inställningar.

## On the phone, over USB (nothing is published)
The computer's half is tested; the phone's half isn't yet. A work laptop may block USB debugging.

1. `npm run phone` serves the built app at `127.0.0.1:4174`, on this computer only.
2. Connect the phone with USB, with USB debugging switched on (Android developer options).
3. On the computer, open `chrome://inspect/#devices`. Under **Port forwarding**, add `4174` → `localhost:4174` and tick "Enable port forwarding".
4. On the phone, open `http://localhost:4174` in Chrome and choose "Install app".

After that it works offline. A new version reaches the phone the next time it is connected and the app is opened. This copy and the one from the web keep separate progress.

## Tests
- `src/ui/ui.test.tsx` and the other screen tests run on the small course in `scripts/test/fixtures/mini`.
- `src/ui/lessons.test.tsx` plays every real lesson to its end, with all answers right.
- Tests sit next to the file they test.

## How it fails, and who finds out
- **`npm run web` stops:** a check failed, the build isn't whole, or it holds personal data. The last line says which. The last site stays as it was.
- **The push is refused ("fetch first"):** the repo on GitHub wasn't empty. Delete it there, create it again with nothing ticked, and push.
- **The page says 404:** Pages isn't switched on, or GitHub isn't finished (give it a few minutes).
- **Storage refused** (private mode): the app runs in memory, and Inställningar warns in red.
- **`content.json` missing or broken:** the start page says so. The history stays on the phone.
- **The phone clears its storage:** the progress is gone unless there is a backup (Inställningar, "Gör backup nu").
- **No Greek voice on the phone:** the app is silent or reads with the wrong voice. Inställningar says which voice it uses.
