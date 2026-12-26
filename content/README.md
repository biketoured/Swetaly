# How to write content

Everything the learner reads or hears lives here. No code knowledge is needed. Later, a script checks these files and turns them into app data; a broken file stops the build instead of reaching the phone.

## How a lesson is made (updated 2026-12-06)
**Now:** lessons are written together in a 6-step loop: Claude proposes an idea → Edvard says what he wants → Claude drafts, runs the checker and 7 reviewers → Edvard answers questions → Claude refines → Edvard gives feedback. See `docs/lesson-workflow.md`; run it with `/lesson-loop`. Each lesson has a work file in `drafts/` (from `templates/lesson-workfile.md`).

**Before (2026-12-05), still possible:**
1. **Edvard writes the story.** He copies `templates/lesson-builder.md` to `drafts/L0XX-name.md` and fills in the story. He can also fill in new and known words, grammar, verb grid, specials, notes and dessert, or leave them for Claude.
2. **Claude builds the rest** around the story and Edvard's wishes: the YAML lesson in `lessons/`, exercises, glosses, word and grammar entries, IDs and timing. Claude asks where something is unclear.
3. The checker (`npm run check:content`) checks everything; `npm run pages` builds the review pages in `build/pages/`. Then Edvard reads it, and a native speaker checks the Italian (`checked_by`).

A filled example of both formats is in `archive/L001-example/`.

## Folders
| Folder | What | Example |
|---|---|---|
| `templates/` | Edvard's lesson-builder template (markdown) | `lesson-builder.md` |
| `drafts/` | One work file per lesson (the whole loop), or Edvard's filled-in lesson builders | `L002.md` |
| `words/` | The dictionary: ID, Italian with article, forms, Swedish gloss, word notes | `a1.yaml` |
| `grammar/` | Grammar points (`g-`), specials (`s-`, small grammar snippets), pronunciation (`p-`) | `g-are-present.yaml`, `specials.yaml` |
| `archive/` | Examples and retired material, never shown in the app | `L001-example/` |
| `lessons/` | One file per lesson: theme, story chapters, exercises, dessert | `L001-al-bar.yaml` |
| `world/` | One file per story arc: characters, places, who says *tu* or *Lei* to whom, running gags | `roger.yaml` |
| `desserts/` | Fun facts and quotes, with source and license | `fun-facts.yaml` |
| `curriculum.yaml` (file) | The plan for all 100 lessons: kind, arc, grammar, word budget; and the grammar points with what each requires | – |
| `corrections/` | Native-speaker fixes, keyed by ID. They always win over the lesson files | (empty for now) |

## Rules
1. **IDs are permanent.** Never change or reuse an ID once it has been used: the learner's progress hangs on it. To fix a typo, edit the text and keep the ID.
2. **Quote every text** with double quotes: `it: "Sì."`. Some YAML readers turn a bare `no` into "false". An apostrophe inside double quotes is fine: `"un po'"`.
3. **Italian is the master text.** `sv` is required. `en` stays empty (`""`) in v1, and English users see the Swedish.
4. **Nouns always carry their article,** and the gloss mirrors it: `"il libro"` → `"boken"`.
5. **Each lesson lists its `new_words` (taught, drilled, shown in "Dina ord") and `known_words` (same or nearly the same in Swedish, e.g. *il bar*: shown and glossed, never drilled).** Every other story word is a support word: glossed on tap, not drilled. Grammar words (articles, prepositions, pronouns) are never `known_words`.
6. **Story words must exist in `words/`,** in one of their `forms` (regular verbs get their present forms from `conj: are|ere|ire|isc`). A word that isn't found stops the build. Names of people and places are listed in `world/`.
   - **Every Italian word in a story must be taught by then:** a `new_word` of this or an earlier lesson, a `known_word`, a name or number, or one of at most 3 `side_words` (glossed, not drilled). The checker blocks anything else.
   - **Lesson fields added 2026-12-06:** `kind: core | filler` (filler = review lesson, no new words: use `side_words`), `arc: roger | students | hotel-roma | road-trip | sicily | side`, `side_words: [...]`, `scene: {sv: "…"}` (a Swedish scene card shown before the story), `names: [...]` (one-off names not in `world/`). **Italian narration (from L032):** a line with `it`, `sv` and `cl` but no `who:`. **Story lines (2026-12-12):** `cl: "…"` after `sv:` is the word-for-word Swedish in Italian word order, shown under the Italian when the learner turns on "Ordagrant"; the Lesson Builder writes it in the last step, and the checker warns (rule `cl`) for a line without it. **Lesson fields (2026-12-12):** `ending: [line ids]` moves the story's last lines (a cliffhanger) to a screen after the dessert (rule `ending`: lines of this lesson, the last ones); `previously: [line ids]` = up to three lines from earlier lessons, narration and dialogue, read aloud at the start, "Tidigare…" (rule `previously`: earlier lessons only, at most 3, about 45 words). Today's grammar is marked in the story automatically, from the grammar point's `covers:`.
7. **Notes are written per language, never translated.** Tag who they help: `misleads: [sv]`. A Swedish-only note simply isn't shown in English. A note or special can have `more: {sv: "…", examples: [...]}`: a "good to know" part shown only behind a "Läs mer" tap (added 2026-12-06, L002). A note can also have a small table, `table: {sv: {headers: [...], rows: [[...]], caption: "…"}}`: the first cell of each row is its heading, cells may mark Italian `*…*`, and the checker blocks a row whose cell count differs from the headers (added 2026-12-11, p-ci-chi).
8. **Status:** `draft` → `checked` (a native speaker has read it; put their name in `checked_by`) → `live`. Only `checked` and `live` lessons reach the app.
9. **`et`** is the expected time in seconds. The lesson builder uses it to fill about 8 minutes.
10. **Every wrong option in a multiple-choice exercise needs `approved: true`** from Edvard before the lesson can be `checked`.

## Exercise types (v1)
| Type | What the learner does | Checked by |
|---|---|---|
| `choice` | Picks one option | app |
| `gap` | Fills in a missing word (choice or typed) | app |
| `translate` | Types the Italian for a Swedish sentence | app (accent rules, typo guard) |
| `verb-grid` | Conjugates a verb for all six persons, with two model verbs shown | app, cell by cell |
| `dictation` | Hears a sentence, types it | app |
| `listen-pair` | Hears one word of a pair, picks which | app |
| `speak` | Says a sentence aloud, then compares with the voice | self-rated |
