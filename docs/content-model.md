# Content model: how words, forms, verb tables, grammar, notes and lessons connect (2026-12-10)

Written by Claude, at Edvard's request (2026-12-10): *"feel free to change the architecture if it would make things less complex or entangled in the future. Better have a good setup for the connections now before it gets big. Thinking especially about the grammar, tags, word definitions and similar, verb trees."*

**Audience:** Edvard and the Lesson Builder session (who write content), and whoever maintains the build.

## Three rules
1. **One fact, one place.** A verb's forms live in the dictionary entry, not also in a grammar table or a lesson. Anything that can be derived is derived by the build, never typed twice.
2. **Everything links by ID, never by position or by text.** `w-parlare`, `g-are-present`, `n-latte`, `L011-e03`. IDs are permanent: progress in the app is stored against them.
3. **Content files say what; the build works out how they connect.** Indexes (which form belongs to which word, which words an exercise tests, where a word is first taught) are computed in `scripts/build-app-content.mjs`, not written by hand.

## The entities
| Entity | Lives in | Key fields | Owner |
|---|---|---|---|
| **Word** (a dictionary entry, one per base form) | `content/words/*.yaml` | `id`, `it`, `pos`, `gender`, `sv`, `forms`, `conj`, `tables`, `notes` | content |
| **Form** (one inflected spelling: *parlo*, *vorrei*) | derived | form → word + tense + person | build |
| **Verb table** (six persons of one tense) | the word's `tables`, or generated from `conj` for regular verbs | `tables: {presente: [6 forms], condizionale: [...]}` | content (irregular), build (regular) |
| **Grammar point** | `content/grammar/g-*.yaml` | `id`, `title`, `parts`, `blocks` (rule / table / note) | content |
| **Note** (trap, contrast, tip, special, pronunciation) | inside a word, a grammar point, `specials.yaml` or `pronunciation.yaml` | one shape everywhere: `id`, `type`, `misleads`, `title`, `sv`/`en`, `examples`, `more` | content |
| **Lesson** | `content/lessons/L*.yaml`, `E*.yaml` | `new_words`, `known_words`, `side_words`, `names`, `grammar`, `chapters/lines`, `exercises`, `dessert`, `ending`, `previously` | content |
| **Sound lesson** (Uttalsdojo) | `content/uttal/U*.yaml` | `id`, `sound` (IPA), `title`, `theory`, `mouth`, `spelling`, `others` (the sound in other languages), `words` (`it`, `sv`, optional `word` = a word's id) | content |
| **Pizza** (the collection) | `content/pizzas.yaml` | `id`, `name`, `from` (country code; label in the app's locales), `draw` (base, toppings and options; app/src/ui/pizzaArt.ts), `ing` ([it, sv] pairs), `fact` (Swedish), `draft` (true until the fact has a `source`) | content (drawing: code) |
| **Curriculum slot** | `content/curriculum.yaml` | place in the course, kind (core / filler), grammar, `requires` | content |
| **World** (arcs, characters, places) | `content/world/*.yaml` | names count as names in stories | content |
| **Dessert** | `content/desserts/*.yaml` | facts and quotes with sources | content |

## How they connect
```text
curriculum slot ──(same id)── lesson ──new_words──▶ word ◀──forms/tables── form index (derived)
                                 │                   ▲  │
                                 │ grammar           │  └─notes──▶ note
                                 ▼                   │
                           grammar point ──blocks──▶ note / rule / table
                                 │
lesson ──chapters/lines──▶ line ──(derived: gloss)──▶ word(s)    ◀── the tap bar reads this
lesson ──exercises──▶ exercise ──(derived: links)──▶ word(s)     ◀── FSRS updates these
```

**Derived by the build** (nobody types these):
- **Line glosses:** every story word is matched to its dictionary entry through the forms. Multiword entries (*per favore*) and elision (*cos'è*) are handled.
- **Exercise links:** the taught words found in an exercise's correct answer (Edvard: automatic only).
- **`taughtIn`:** the lesson where a word first appears in `new_words`.
- **Form index:** for every form in a verb table, which tense and person it is. This drives the tap bar's grammar line ("vorrei = jag-formen (io) av volere, konditionalis") and its verb tree.
- **Present tables for regular verbs** (`conj: are | ere | ire | isc`).

## Changes, each marked done or proposed
**P1. Verb tables belong to the dictionary.** Done in the build; content to be filled.
- A word may carry `tables`, keyed by tense: `presente`, `passato_prossimo`, `imperfetto`, `futuro`, `condizionale`, `congiuntivo`, `imperativo`. Each tense has six forms in the order io, tu, lui/lei/Lei, noi, voi, loro.
- Regular verbs get `presente` from `conj`. Irregular verbs (*essere, avere, volere, andare, stare, fare, vedere*…) need `tables` written by hand and checked by a native speaker; never generated.
  ```yaml
  - id: w-volere
    it: "volere"
    pos: verb
    forms: ["voglio", "vuoi", "vuole", "vorrei"]
    tables:
      presente: [voglio, vuoi, vuole, vogliamo, volete, vogliono]
      condizionale: [vorrei, vorresti, vorrebbe, vorremmo, vorreste, vorrebbero]
    sv: "att vilja"
  ```
- The build warns about an unknown tense or a table without six forms. Since 2026-12-10 it also warns when a grammar table shows a verb's forms differently from the dictionary. Today all tables agree; *avere* and *essere* can't be checked until they get `tables`.
- **Next step (proposed):** a grammar table block could say `verb: w-parlare` and `tense: presente` and get its forms from the dictionary, so the forms are written only once. The existing `forms:` lists keep working.

**P2. Grammar points say which forms they teach.** Done 2026-12-11 for the grammar dojo (`docs/grammar-dojo.md`); the "Läs mer" link in the tap bar is still proposed.
- An optional `covers:` on a grammar point, e.g. `{conj: are, tense: presente}`, `{articles: [un, una]}` or `{adjectives: [w-piccolo], numbers: [sg]}`.
- The tap bar can then offer "Läs mer: Verb på -are i presens" under the grammar line, and the future grammar dojo ("put the verb in the right tense") knows which forms belong to which point.
- Costs one line per grammar point.

**P3. Exercises may name the grammar point they drill.** Done 2026-12-11. The build also finds the points by itself, through the notes on the exercise, its options and its common errors.
- An optional `grammar: g-indef-article` on an exercise, only where the exercise is a grammar drill (L008-e03 *un/una*).
- It makes the panel's Q7 possible: a grammar mistake becomes its own review item. It also feeds the grammar dojo (articles).

**P4. One tag list, not free text.** Proposed; not needed for v1.
- When tags come (word games by topic, filters in Ordlista), keep them in one file, `content/tags.yaml`, with ids like `topic-food` or `register-formal`.
- The checker refuses unknown tags. Free-text tags drift ("mat", "food", "Mat") and can't be renamed safely.

**P5. Word meanings stay one string for now.** Proposed for later.
- `sv: "att ta; beställa (på bar)"` works for the tap bar. If the bar should ever show only the meaning used in that sentence, the entry would need `senses:` (a list), and lines would need to point to a sense.
- That's real work for every word, so not before it's needed.

**P6. One note shape everywhere.** Already true.
- Word notes, grammar notes, specials and pronunciation boxes share one shape and one ID space (`n-`, `s-`, `p-`), and lessons show them by ID (`shows_notes`).
- The learner's own note (Ordlista) is stored in the app's log, never in content. So a content update never overwrites what the learner wrote.

**P7. Italian words in Swedish text are marked `*…*`.** Decided by Edvard, 2026-12-10. All existing content was marked by hand on 2026-12-10 (311 texts in 23 files).
- Mark Italian words in every Swedish explanation text: word meanings (`sv` in words/), note titles and texts, grammar titles, part titles and rules, specials, option and common-error `feedback`, hints, and dessert titles and texts. Example: `*Sono* = jag är.`
- Not marked: the story itself (lines, scenes, narration, chapter titles), lesson themes, exercise prompts to translate, `examples` (already split into Italian and Swedish), proper names (Vicenza, Via Postumia) and loanwords used in a Swedish sense (espresso, grappan, cappuccinon).
- Punctuation stays outside the marks: `*come stai*?`. Endings are marked: `*-are*`. Quotes around a purely Italian phrase are dropped.
- The app shows marked words bold, in the learner's chosen style: italics (default), dark green or dark blue (Settings). Unmarked text stays plain.
- The review pages (`npm run pages`) show them bold italic.
- Stories are the exception (Edvard, 2026-12-10): Italian lines in the normal text style, Swedish translations and narration in dark grey (`--story-sv`, #55534c).

**P8. Verb grids.** The app side is done (2026-12-10); no lesson has one yet.
- An exercise `type: verb-grid` with `verb: w-…` and an optional `tense:` (default `presente`). `models: [w-parlare, w-abitare]` is optional: the pattern verbs, shown folded. `common_errors` work as for typed answers.
- The six forms come from the verb's dictionary `tables` (or `conj` for regular verbs in the present). `answers:` in the lesson is used only when the dictionary has no table for that tense; if both exist and differ, the dictionary wins and the build warns.
- The app blanks 2 or 3 persons at random each time (Edvard). Each typed blank is one FSRS answer on the verb's production card (Edvard chose this over one answer per grid). For the 60% pass mark the grid is one exercise, right only if every blank is right (Claude's choice, for review).
- A `then:` follow-up sentence (as in the archived L001 example) is not shown yet; the build warns.

**P9. A word may carry `prompt:`.** Done 2026-12-11. It is the Swedish the learner sees when they must write the word. Without it the build cuts the Italian answer out of `sv` by itself, and warns if it can't. `prompt: false` = never asked (*il*, *ah*).

**P10. Exercise weight and skill; word frequency.** Done 2026-12-21.
- An exercise may carry `weight: 2` or `3` (default 1): it counts that many times in the lesson's score (Edvard decides which tasks later). The build warns on other values.
- Each exercise gets a `skill` for the skills web on the lesson-end screen, from its type: choice = reading, dictation = listening, translate = writing, speak = speaking, gap and verb-grid = grammar (counted through the grammar points instead). A `skill:` field on the exercise overrides it.
- Each single word gets `freq: { lemma, rank, pm }` from `content/words/word-lemmas.tsv` (rank among Italian dictionary words, occurrences per million; rank null when the sources lack the word). Phrases get none. The build warns when a single word has no row: run `node scripts/build-frequency.mjs` again (it needs the downloads in `.scratch/freq-dl/`, see the script's header).

## What the app reads
Only `app/public/content.json` (schema 1), described in `app/src/content/types.ts`. A field added to the JSON must be added to that file too; the type check catches a mismatch. Old progress keeps working when content changes, because it's keyed by IDs. An answer for a removed word stays in the log and is ignored.
