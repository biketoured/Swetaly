# Phone test page

**What it tests:** what the app needs from Chrome on Edvard's Android phone, before any app code depends on it.

| # | Test | Why it matters |
|---|---|---|
| 1 | Which Italian voices exist (on the phone or over the network) | All listening exercises |
| 2 | **Blind test of double consonants** (caro/carro, sono/sonno, casa/cassa …): 10 rounds | Decides whether G7 (double-consonant listening) can be in v1 |
| 3 | Read-along: do sentence start/end events fire reliably? Do word-boundary events exist? | G6 read-along by sentence; word-level highlighting |
| 4 | Speech recognition in Italian and Swedish | Speaking exercises: real recognition or "say it and compare" |
| 5 | Share a JSON file through Android's share menu | G11 "Back up now" |
| 6 | Persistent storage | Progress must survive Chrome clearing storage on its own |

At the end, press **Copy results** and paste them to Claude.

## How to open it on the phone (about 10 minutes the first time)

The microphone and file sharing only work on `https://` or on `localhost`. The simplest safe route is USB, so nothing is published on the internet:

1. **Phone:** Settings → About phone → tap "Build number" 7 times (turns on Developer options). Then Settings → System → Developer options → turn on **USB debugging**.
2. Connect the phone to the PC with a USB cable and accept "Allow USB debugging" on the phone.
3. **PC:** in the project folder, run `node tools/speech-test/serve.mjs`
4. **PC, Chrome:** open `chrome://inspect/#devices` → **Port forwarding…** → add `8765` → `localhost:8765` → tick "Enable port forwarding".
5. **Phone, Chrome:** open `http://localhost:8765`
6. Run the tests, press **Copy results**, and send them to Claude (e.g. paste into a note or email to yourself).
7. Stop the server with Ctrl+C. You can turn USB debugging off again afterwards.

**How it fails:**
- `node : The term 'node' is not recognized` means the terminal was opened before Node.js was installed. Close VS Code completely and reopen it, or run `& "C:\Program Files\nodejs\node.exe" tools/speech-test/serve.mjs`.
- If the page doesn't load on the phone, port forwarding isn't active: check step 4, and that the cable is a data cable.
- If the phone shows a JSON message like `{"code":404,"data":…,"message":"Not Found"}`, another app on the phone uses that port (seen on a OnePlus 12 with port 8080). Start the server on another port, e.g. `node tools/speech-test/serve.mjs 8790`, and change the forwarding rule to match.
- If speech recognition says `not-allowed`, the mic permission was refused: allow it in Chrome's site settings.
- Recognition sends audio to Google's servers unless the phone does it on the device. This is the same privacy notice as in the architecture (§8).
