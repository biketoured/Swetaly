# Hippolangus Greek (pilot)

An app of its own for learning Greek from Swedish: seven lessons and three extras. Copied from the Italian app (commit `32ed76c`, 2026-12-26) and rewritten for Greek. Only Edvard uses it. The two apps may drift apart.

The plan for the ten lessons is in `outline.md`. What is done and what is left is in `memory/`.

## Folders
| Folder | What |
|---|---|
| `content/` | The course, YAML only: `lessons/`, `words/a1.yaml`, `grammar/`, `desserts/`, `world/` (one file per story), `curriculum.yaml` (the ten slots) |
| `app/` | The phone app (`app/README.md`: run, build, put it on the phone) |
| `scripts/` | The checker, the content build and the tests of all scripts |
| `scripts/test/fixtures/mini/` | The tests' own small course, so rewriting a real lesson never breaks a test |
| `memory/` | Where things stand, facts and rules, open tasks |
| `.web/` | The built web page in a git folder of its own, pushed to the public repo `hellenized`. Not in this repo |

## Write or change a lesson
1. Edit the files in `content/`. Everything else follows from them.
2. `npm run check:content` in this folder. *Block* must be fixed. *Warn* is a judgement call.
3. `npm run check` in `app/`. It builds the content, checks types, code, licences and colours, runs the tests, and plays every lesson from start to end.

A broken file stops the build with its name, and the app keeps the content it had. An ID is never changed or reused: the progress on the phone hangs on it.

## The formats, in short
The Italian app's formats (`../docs/content-model.md`, `../content/README.md`) apply, except:

- **The field `it:` means the Greek.** The name is kept so that a fix can be moved between the two apps.
- **A noun is written with its article** (`it: "το πλοίο"`) and is one thing to tap in a story.
- **`cases:`** gives a noun's forms without article, `{nom: [singular, plural], acc: […], gen: […], voc: […]}`. A story may use the forms listed.
- **`conj:`** gives a regular verb's present tense: `a` (-ω), `b1` (-άω), `b2` (-ώ), `omai` (-ομαι). Irregular verbs get `tables: {present: [six forms]}`.
- **`covers:`** on a grammar point feeds the grammar dojo: `verbs` or `conj`, `articles`, `cases` or `prepositions`. There is no adjective drill.
- **World files** have `emblem: boat | mountain` (drawn above each chapter). A character's `name:` is the subject form, and `forms:` holds the others.
- **`picture:`** on a lesson names a drawing in `app/public/pictures/` for the book cover.

The checker also blocks a missing or wrong accent, and Greek words with a Latin letter in them (o and ο look alike).

## What is different from the Italian app
- **Typed answers** (`app/src/engine/answer.ts`): a missing accent is always right with a slip. Accents alone never make an answer wrong; they are "almost" only when the learner writes one that makes another word (πού for που). An apostrophe typed as an accent counts as the accent. One wrong letter in the whole answer is right with a slip, two are "almost", three or more are wrong; a word spelled by ear (η ι υ ει οι, ο ω, ε αι) is never worse than "almost". Still wrong: another Greek form, a missing final -ς, and any wrong letter in a word under 4 letters. Latin letters are not graded: the app asks for the Greek keyboard.
- **The ship instead of the Pizzeria:** 100 islands on a fixed route (`content/islands.yaml`, rules in `app/src/engine/ship.ts`, screens in `app/src/ui/ship/`).
- **A map of Greece** with the Italian map's three layers and one for the islands (`content/map/stories.json`, `app/src/ui/map/`). Where the drawings and the data come from: `tools/islands/README.md`.
- **The lesson end counts words met and known**, not "the 1,000 commonest words", which would need a Greek word-frequency list.
- **Its own storage** (`hippolangus-greek`) and its own backup files. A backup from one app is refused by the other.

## Moving a fix from the Italian app
There is no automatic link. Compare the two files (for example `app/src/engine/fsrs.ts`), copy the change by hand, and run `npm run check` in `app/`.
