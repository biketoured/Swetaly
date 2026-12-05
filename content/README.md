# How to write content

Everything the learner reads or hears lives here, as YAML files. No code knowledge is needed. Later, a script checks these files and turns them into app data; a broken file stops the build instead of reaching the phone.

## Folders
| Folder | What | Example |
|---|---|---|
| `words/` | Every word: ID, Italian with article, forms, Swedish gloss, word notes | `a1.yaml` |
| `grammar/` | One file per grammar point: rule, table, contrast/trap/tip notes | `g-are-present.yaml` |
| `lessons/` | One file per lesson: theme, story chapters, exercises, dessert | `L001-al-bar.yaml` |
| `world/` | Characters, who says *tu* or *Lei* to whom, running gags | `characters.yaml` |
| `desserts/` | Fun facts and quotes, with source and license | `fun-facts.yaml` |
| `corrections/` | Native-speaker fixes, keyed by ID. They always win over the lesson files | (empty for now) |

## Rules
1. **IDs are permanent.** Never change or reuse an ID once it has been used: the learner's progress hangs on it. To fix a typo, edit the text and keep the ID.
2. **Quote every text** with double quotes: `it: "Sì."`. Some YAML readers turn a bare `no` into "false". An apostrophe inside double quotes is fine: `"un po'"`.
3. **Italian is the master text.** `sv` is required. `en` stays empty (`""`) in v1, and English users see the Swedish.
4. **Nouns always carry their article,** and the gloss mirrors it: `"il libro"` → `"boken"`.
5. **Story words must exist in `words/`,** in one of their `forms`. A word that isn't found stops the build. Names of people and places are listed in `world/`.
6. **Notes are written per language, never translated.** Tag who they help: `misleads: [sv]`. A Swedish-only note simply isn't shown in English.
7. **Status:** `draft` → `checked` (a native speaker has read it; put their name in `checked_by`) → `live`. Only `checked` and `live` lessons reach the app.
8. **`et`** is the expected time in seconds. The lesson builder uses it to fill about 8 minutes.
9. **Every wrong option in a multiple-choice exercise needs `approved: true`** from Edvard before the lesson can be `checked`.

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
