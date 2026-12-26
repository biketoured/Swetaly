# Hippolangus — technical architecture

How the code is built. The product is in `project-overview.md`; engine and grading rules in `docs/app-build-plan.md`; the grammar dojo in `docs/grammar-dojo.md`; the content format in `content/README.md` and `docs/content-model.md`. Code comments cite §4–§6 of this file.

## 1. Stack
- A mobile-first PWA: React + TypeScript + Vite, Vitest and React Testing Library, a PWA plugin for offline use, Oxlint.
- FSRS via ts-fsrs 6.0.1. Storage: IndexedDB behind a small layer in `app/src/storage/`.
- Target: Chrome on Android. Development in a desktop browser at phone width (a centred column on desktop).

## 2. Architecture rules (keep the code easy to hand over)
1. The engine (`app/src/engine/`) is pure: no React, no storage, no browser APIs.
2. UI components never touch IndexedDB directly; they go through the app context.
3. Scheduling lives in the engine only; exercise components don't schedule.
4. Answer checking is a pure function with its own tests.
5. Speech is optional; the app works fully without a microphone.
6. Progress never assumes an account exists.
7. Every tunable number lives in `app/src/engine/config.ts`.
8. Every UI text goes through a translation key (`app/src/locales/sv.json`, `en.json`). Italian text is marked `lang="it"`.
9. Learner-facing content texts are Swedish; the YAML keeps an empty `en:` field so a second language is writing work, not code work.

## 3. Content
- YAML in `content/`, compiled to `app/public/content.json` by `scripts/build-app-content.mjs`. The build stops on errors and leaves the old file in place.
- Every item has a permanent ID that is never reused; progress is keyed by it.
- Nouns are shown with their article and a definite Swedish gloss without parentheses (`il libro – boken`); where *l'* hides the gender, it is written out. Verbs as "att …". Fixed expressions are one entry each; homographs are separate entries.
- Glosses are our own writing (database law: never copy a dictionary).
- Author-only fields (`check`, `source`) never reach content.json.

## 4. Lesson anatomy
```text
Lesson (one theme)
  ├─ 1–2 story chapters, each followed by exercises
  │    (multiple choice, gap fill, typed translation, dictation, verb grid, speaking)
  ├─ word cards and grammar questions (new words, due old words, due grammar)
  └─ dessert: a fact or a quote; no rating
```
- **Speaking** (L001–L006): listen-and-repeat with the Italian shown (`mode: repeat`, `fsrs: false`); after a mismatch the learner can retry or tap "Jag sa det". The checker warns when such an item lacks these fields (`lightSpeakingUpTo`).
- **Speech recognition** (postponed): compare the transcript strictly, after the same normalising as typed answers; exact or an accepted variant; ignore confidence; a mismatch shows "Jag hörde: …". Tested on one speaker only.
- **Read-along:** a speaker button per line; the phone's voice gives no word-boundary events, so highlighting would be per sentence.

## 5. Answer checking
Steps: trim → normalise Unicode and whitespace → lowercase → remove harmless punctuation → exact → accepted variants → small typos.

Results: `exact`, `accepted-variant`, `accent-mild`, `accent-meaning`, `typo`, `double`, `hint`, `wrong`, `empty`, `dont-know`. The correct form is always shown, and the feedback says why.

| Case | Example | Grade | Tier |
|---|---|---|---|
| Exact or accepted variant | | Bra | dark green |
| Missing or wrong-direction accent that doesn't change meaning | perche, verrá | Bra | light green |
| One-keystroke typo (not on words under 4 letters, never when it makes another real form like ho/ha) | | Bra | light green |
| Meaning-changing accent | e/è, da/dà, si/sì | Svårt ("almost") | yellow |
| Single vs double consonant | fato/fatto | Svårt ("almost") | yellow |
| Right with a clue (Ledtråd) | | Svårt at best | |
| Wrong | | Igen | red |

- "Almost" and clue answers don't count toward the 60% pass mark.
- `common_errors` in the content give a specific message for a known wrong answer (`result: hard` = almost).
- "Jag hade rätt" overrules the checker and is logged as `override`. Undo logs `undo`; nothing is deleted.
- "Vet inte": no FSRS rating; the word is due again in 1 day.
- Lookups are free: logged, no FSRS effect.
- No timer; response time isn't used.

## 6. Data: the event log is the master record
- **Events** (append-only, in IndexedDB): `answer`, `dont-know`, `exercise`, `grammar`, `lesson-start`, `lesson-finish`, `known`, `unknown`, `add`, `undo`, `override`, `note`, `lookup`, `uttal` (one finished Uttalsdojo lesson: score and each word's voice and self parts), `pizza` (a pizza taken out of the oven: which one, hot or cold, and the oven's learning day) (types in `app/src/engine/events.ts`). New event types or fields are safe: the engine ignores what it doesn't know.
- **State** is rebuilt from the log by `replay()`; it is a cache. Any rule change can be replayed over the full history.
- **Levels** (`app/src/engine/levels.ts`): bands at 3 / 10 / 21 days of stability for recognition (Kända ord) and production (Bemästrade ord); ◯ ◔ ◑ ●, with text labels so colour is never the only signal.
- **Backups:** a snapshot of the log before every schema migration (last 5 kept); "Gör backup nu" shares a `.txt` file of JSON (Chrome on Android refuses `.json`); import accepts both and refuses foreign files. The lesson-end screen shows a quiet line with "Spara backup" (`ui/BackupLine.tsx`) when the last backup is more than 14 days old (`CONFIG.backupReminderDays`), or, if there is none, when the first logged event is; only on Tuesdays, Thursdays and Sundays (`CONFIG.backupReminderWeekdays`, by the learning day). The line and Settings say where to put the file: Google Drive (Android) or Filer/iCloud Drive (iPhone), or an email to oneself. Loading a file that holds everything on the phone counts as a backup from the file's date, so a learner who moves to a new phone isn't reminded at once.
- **Home screen:** once, on the main page after L001 is finished, and only in a browser tab (not `display-mode: standalone`), a notice slides down for 8 s: "Spara webbsidan på hemskärmen så sparas dina framsteg säkrare." Its "Så gör du" button opens a pop-up with the steps for the phone (`ui/HomeScreenHint.tsx`; kv `homeHintShown`). Reason: iPhone Safari deletes a site's data after about 7 days without a visit unless the app is on the home screen. On iPhone the home-screen app has its own storage, separate from Safari, so the steps start with a backup and end with reading it in; on Android the installed app shares Chrome's storage.
- **Lesson-end screen** (Edvard 2026-12-20/21): the back of the book cover (`ui/EndBack.tsx`, numbers from `engine/summary.ts`). The weighted first-try score (`lesson-finish.score`, which also decides the pass), a skills web of six skills as progress toward A1 (targets in `CONFIG.a1`: Ordförråd and Grammatik grow with memory stability, Läsa, Hörförståelse, Skriva and Tala with right first tries per exercise skill, Skriva also with auto-checked dojo answers, Tala also with Uttal), two pizzas with the met and known words among the 1,000 commonest, and the share of running text those words cover. Growth (+n) is shown against the numbers when the lesson opened; a practice replay shows its score and the numbers as they stand, with no (+n). Leaving the word dojo after an answer shows the known-words pizza for about 3 s (`ui/dojoNote.ts`).
- **Pizza collection** (Edvard 2026-12-22; instead of streaks; `engine/pizza.ts`, `ui/PizzeriaScreen.tsx`, drawn by `ui/pizzaArt.ts` from `content/pizzas.yaml`): any finished lesson (new, replay or Uttal) lights the oven, shown as "Ugnen är tänd" on the end screen. From 04:00 the next learning day a pizza waits; the first visit to the main page takes it out (a random one not yet collected, logged as a `pizza` event) and shows it: hot the day right after (it steams on the shelf), cold any later day. The oven holds one pizza: oven days in between give no extra pizzas. When all are collected no more come. The Pizzeria tile opens the three latest pizzas, a button to all pizzas (empty places for the rest; a tap opens the card: origin, ingredients it – sv, the fact marked "utkast" while it has `draft: true`, when collected) and the numbers from the back of the book plus lessons finished and minutes in lessons.
- **Map of Italy** (Edvard 2026-12-25; `#/karta`; rules in `engine/storymap.ts`, screen in `ui/map/`): Story (a region is painted once a finished lesson took place there; a ring per place; or one person's trail, at most four legs), Namn and Städer, with a find-it exercise that logs nothing. Where lessons take place: `content/map/stories.json` → `map` in content.json; a lesson without a place only gives a build warning and is left out of the map. The land and the emblems are built files (`scripts/build-app-map.mjs`). The screen loads when first opened (about 99 KB zipped), is stored offline with the rest, and shows a message if it can't be read.
- **Settings:** UI language, text size (1, 1.15 or 1.3; the root size is capped at 20.8 px whatever the browser adds), speech speed, Italian-word style, Ordagrant, backlog counter, Uttal's voice rating (ask / on / off).

## 7. Testing
- `npm run check` in `app/`: content build, `tsc`, Oxlint, Vitest (engine, storage, screens, FSRS over weeks and a break), licences. Root `npm test`: content-tool tests. `npm run check:content`: the checker.
- Screen tests drive whole lessons by clicks with a fake clock and an in-memory store.

## 8. Privacy
- The event log stays on the phone. No analytics, no backend.
- Before speech recognition is used: a notice that audio may go to Google, with consent stored in settings (`uttalVoice`: asked before the Uttalsdojo's first test; off = self-rating only). Only the Uttalsdojo listens; transcripts stay in the log on the phone.
- Data rules for any future sync are in `memory/long-memory.md`.

## 9. Visual rules
- Large text, adjustable size, touch targets ≥ 44 px, screens work at 320 px.
- No confetti, mascots or full-screen congratulations; a small green ring on a fully right answer (off with reduced motion).
- Colour plus text or icon, never colour alone.
- Colours are CSS variables at the top of `app/src/ui/style.css` (the main colour is `--main`, text on it `--on-main`); Edvard tunes them on the design page (`#/design`). The palette (Edvard, 2026-12-12) comes from the research rule in `tools/palette/research.html` (OKLCH; warm beige background; contrast and colour-blindness checks): beige page #f7efe0, cards #fdfaf4, dark green #1e4731, coral accent #e37e6a (Edvard: green, cream and red; fills and edges only, never text; no pale accent tint, as it equals the wrong tint), feedback teal #157365 / amber #8d5e00 / dark rust #791a00 with tints at OKLCH lightness 0.93, chroma 0.04. Kept from the first palette: stone lines, sky blue (tap words, info, Lätt), purple grammar marks. Rating buttons flash the feedback tints (Igen, Svårt, Bra) and sky-pale (Lätt). Settings: the lesson words' underline in blue (default) or the accent. That palette is the default theme, Italia; Settings → Färgtema also offers Bläck (raven, cream, royal blue, traffic-light feedback), Venezia (wine, an ivory page, light-blue cards, gold), Toscana (soil brown, parchment, ochre, sky) and three dark themes, Italia notte, Venezia notte and Toscana notte: `html[data-theme=…]` blocks override every colour, chosen for style and not checked for colour blindness (Edvard), with all text at WCAG 4.5:1 or more. The design page has a theme selector and `#/design/<theme>` links.
- Settings shows the content version, so a stale offline cache is easy to spot.
- Motion (Edvard, 2026-12-17; "sleek, soft and fast"): a screen change slides softly in 0.25 s, deeper screens from the right and back from the left (`changeScreen` in `app/src/ui/App.tsx`, the browser's view transitions; a plain cut where they are missing, and a fade with reduced motion). Opening and leaving a lesson go through the book instead (`app/src/ui/book.ts`, plain DOM and Web Animations, outside React so the cover stays while the screen changes under it; a cut where the Web Animations API is missing). At the end of a lesson the cover swings shut and the book turns over to its back, the lesson-end screen; "Stäng boken" shrinks the back into the next-lesson card. Task steps in a lesson are paper sheets on a pile, the next laid on top ("lägg ett blad", `SHEET_STEPS` in LessonRunner.tsx). Answer marks are hand-drawn SVG strokes (`marks.tsx`). Buttons give a little when pressed; the progress bar glides; no tap flash. The main-page painting paints itself in (dots and mosaic, about 1.1 s; blur and reduced motion fade in whole); the work is cut into small steps, at most 8 ms per frame (`painter` and `paintIn` in `app/src/ui/painting.ts`), so the page answers taps while it paints. A painted picture is kept in memory, so returning to the main page shows it at once. The place name sits on a frosted patch of the page colour. Buttons have a 1.5 px border; paragraphs use `text-wrap: pretty`.
- The phone's status bar takes the theme's page colour (`statusBarColour` in `AppContext.tsx`; `#f7efe0` in `index.html` and the manifest until the app has loaded). The two Garamond files are preloaded in `index.html`, so the text doesn't jump from a fallback font.

## 10. Handover
A colleague can clone the repo, install, start the app and run the tests by following `app/README.md`.
