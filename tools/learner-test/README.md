# Learner test view

**What it is:** lessons L001–L008 as a learner sees them, step by step on the phone: scene → story → grammar → exercises → word round → dessert → comment. It records what you do, so we can see minutes per lesson, where you stop and which words you look up.

**What it is not:** the v1 app. There is no FSRS, no memory between lessons, no offline mode and no microphone. It is a throwaway prototype for one usability test (decided by Edvard on 2026-12-07: all lessons in one sitting, on the home Wi-Fi, no microphone). Background: `proposals/phone-test-readiness-2026-12-06.md`.

## Files
| File | What |
|---|---|
| `tools/learner-test/index.html`, `app.js`, `style.css` | The page and the lesson runner |
| `tools/learner-test/answer.mjs` | Answer checking for typed answers (a prototype of `docs/architecture.md` §5); unit-tested |
| `scripts/build-learner.mjs` | Compiles `content/` into `build/learner/content.json` and copies the files above next to it |
| `scripts/serve-learner.mjs` | Serves `build/learner/` on the home Wi-Fi |
| `scripts/test/learner.test.mjs` | Tests for the checker and the build (`npm test`) |

## How to run it (home Wi-Fi only, never a work or public network)
1. **PC:** `npm run learner` builds the view. Run it again after every content change.
2. **PC:** `npm run serve:learner`. It prints an address such as `http://192.168.1.20:8767`.
   - The first time, Windows asks whether Node.js may accept connections: allow **private networks** only.
   - The Wi-Fi must be marked as a *private* network in Windows (Settings → Network → Wi-Fi → your network → Private).
3. **Phone** (on the same Wi-Fi), in Chrome: open that address.
4. The PC prints `New device: 192.168.1.42` when the phone connects. To lock the server to your phone, stop it (Ctrl+C) and restart it with `npm run serve:learner -- --allow 192.168.1.42`.
5. **When you are done:** on the home screen of the view, press **Visa resultat att kopiera** → **Kopiera**, and paste the result to Claude. Then stop the server with Ctrl+C.

## Alternative: USB cable (nothing listens on any network)
Safer on a work laptop, since only the PC itself can reach the server.
1. Start the server with `npm run serve:learner -- --host 127.0.0.1`.
2. Connect the phone by USB, as in `tools/speech-test/README.md` (USB debugging on).
3. In Chrome on the PC, open `chrome://inspect/#devices` → **Port forwarding** and add `8767` → `localhost:8767`.
4. On the phone, open `http://localhost:8767`.

## What is recorded (only on the phone, in Chrome's storage for that address)
- When a lesson is opened, started, finished or left halfway, and each step you reach.
- Every answer: what you typed or chose, the result, the time it took, and whether it was a second try.
- Every word you tap, every "sv" you open, every time you play audio.
- When the page goes to the background and comes back (so pauses can be told apart from slow answers).
- The "who are you playing" field and your end-of-lesson comment.
Nothing is sent anywhere. The PC only serves files; it never receives the log.

## How it fails
- **"Kunde inte ladda lektionerna"**: the build hasn't been run, or the server isn't running. Run steps 1–2.
- **The page doesn't load on the phone:** the phone isn't on the same Wi-Fi, the Windows firewall blocked Node.js (allow it on private networks), or the Wi-Fi is marked as a public network in Windows.
- **The server says "Found several network addresses":** pick the Wi-Fi one, e.g. `npm run serve:learner -- --host 192.168.1.20`.
- **"Ingen italiensk röst hittades"**: the phone has no Italian voice loaded yet. Reload the page; the phone test (2026-12-06) found one it_IT voice on the OnePlus 12.
- **The log lives under the exact address.** If the PC gets a new address from the router (e.g. after a restart), the phone sees a new site with an empty log, and the old log stays under the old address. So copy the results at the end of each sitting.
- **"Loggen kunde inte sparas"**: Chrome's storage is full or blocked; copy the results at once.
- Speaking items have no microphone over plain http (Chrome only allows it on https or localhost). In this test you say the line aloud and tap "Jag sa det".

## Known limits (fine for this test, must be solved in the app)
- Font sizes are in px. Chrome's own text-size setting still enlarges them, but the app should use relative sizes and the v1 font-size setting.
- The typo guard only forgives a typo inside one word, and never when the typo produces another real form (*ho/ha*). Synonyms are only accepted from each exercise's `accept` list.
- No undo of the last answer (a v1 feature).
- Reloading the page in the middle of a lesson restarts it (the log keeps what happened).
