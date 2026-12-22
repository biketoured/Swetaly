# The grammar dojo

Decided by Edvard 2026-12-10 and 2026-12-11; built 2026-12-11 on the branch `grammar-dojo`.

The grammar dojo asks about grammar the learner has met, when it is time to repeat it. A question is a sentence from a story with one word missing:
- **Articles** (*il/la/l'*, *un/una*): pick from buttons.
- **Prepositions** (*di/a/in/per*): pick from buttons. Opens after L012.
- **Verbs:** type the form. The Swedish sentence, the infinitive, the tense and the person are shown, so only one answer fits.

It opens from the Dojo page (main page → Dojo → Grammatik), which says whether something is due.

## What Edvard does

**Write example sentences** in `content/words/verb-examples.yaml`. The instructions are at the top of that file. One sentence becomes six, one per person:
```yaml
verb_examples:
  w-volere:
    condizionale:
      - it: "[verb] sempre cantare."
        sv: "[jag] skulle alltid vilja sjunga."
```
Two rules: the Swedish names the person (`[jag]`), and no other word may change with the person, in either language. Adjectives (*stanco/stanchi*, Swedish *hungrig/hungriga*) and *mio, tuo, mi, ti* change. Adverbs (*sempre, bene*) never do. Unseen words are fine (Edvard): the Swedish gives the meaning.

The content build adds the empty rows itself (`scripts/lib/skeletons.mjs`): for every verb and tense a grammar point drills, once a lesson has taught the verb, six rows with `it: ""` / `sv: ""`, only when the verb and tense have no block yet. An existing block is never topped up: Edvard decides how many sentences a verb gets. It only inserts lines; it checks that every existing sentence is unchanged before writing, otherwise it warns and leaves the file alone. Empty rows are skipped.

The sentences show under the verb tree at once. They become dojo questions when a grammar point in a lesson covers that verb and tense, and the lesson where the verb is taught is passed.

**Write adjective sets** in `content/words/adjective-examples.yaml` (Edvard, 2026-12-20; instructions at the top): whole sentences with the adjective in `[ ]` once, e.g. `it: "La luna è [colorata]."` / `sv: "Månen är färgglad."`. The bracketed form is the answer; the buttons are the forms the point covers (now the singular, *piccolo / piccola*). Plural sentences are kept and wait (with a warning) until a point covers `numbers: [sg, pl]`. The content build adds four empty rows (m sg, f sg, m pl, f pl) for every adjective a lesson teaches as a new word, from the first lesson with an adjective point on (L021), when it has no block yet; same safety rules as for verbs (`writeAdjSkeletons` in scripts/lib/skeletons.mjs). The same adjectives are covered automatically by every adjective point from its lesson on (Edvard, 2026-12-20; `taught: false` turns it off); earlier adjectives (*italiano, nuovo*…) are listed by hand in `covers:`. A drill opens when the lesson that teaches the adjective is passed.

**Add a grammar point to the dojo** with `covers:` in its file, `content/grammar/g-….yaml`:
```yaml
covers: {verbs: [w-essere], tense: presente, persons: [io, tu, lei]}   # or {conj: are, tense: presente, …}
covers: {articles: [il, la, "l'"]}
covers: {prepositions: [di, a, in, per]}
covers: {adjectives: [w-piccolo, w-fresco], numbers: [sg]}   # numbers: sg, or [sg, pl] once plurals are taught
```
The build finds the sentences by itself; nothing is tagged by hand. Adjectives in story lines are only asked where a noun in the same line shows the gender and number (*Frutta ___!*), and never when a noun points the other way (*Ma è piccolo… e di latta!*), in a set phrase (*mi è caro*), or when there is only one form to pick (*grande* in the singular). Adjectives must end in *-o* or *-e*; plural forms come from the dictionary's `forms:` (*freschi*, *vecchi* can't be guessed). `skip: [L011-c2-09]` leaves out a line that would be wrong (there, *sei* means six).

## How it decides what to ask

1. **A point opens** when its lesson is passed and at least 6 different sentences come from passed lessons.
2. **Answers are pooled per point**, from the dojo and from lesson exercises (first try only, never practice). When the point is due and the pool holds 4 answers, they count as **one** review: Bra from 85% right, Svårt from 70%, otherwise Igen. FSRS then picks the next day. Before its first review, a point is always due. Points that drill a core verb grow slower, so they come back more often: a passed review keeps 0.4 of the growth (*essere, avere, fare, andare, potere, volere, dovere*) or 0.7 (*venire, sapere, dire, stare, dare*); a point with several verbs takes its slowest. Numbers in `CONFIG.grammar.growth`, groups in `VERB_GROWTH` (scripts/lib/drills.mjs).
3. **A miss** brings the point back the next day (04:00), normally with another sentence. It doesn't reset the memory.
4. **"Vet inte"** is neutral: the point waits until the next day. A right answer **with a clue** ("Ledtråd") is worth half.
5. **The three-card rule** (Edvard, 2026-12-12): the three points after the one being asked are fixed. A point asked again comes back fourth at the earliest; if fewer points are due, it comes after them, and if it is the only one, it is asked again at once. The same rule holds in the word dojo, the writing dojo and a lesson's word cards (`lockedQueue` in `app/src/engine/queues.ts`).
6. **Lessons take some too.** A regular lesson has at most 5 reviews, of which at most 2 are grammar. An E lesson adds up to 6 grammar questions. They don't count towards the 60% pass mark.

The numbers are in `app/src/engine/config.ts` (`grammar`).

## Fair blame (C4)

For exercises where you pick an option:
- A right pick may be a guess, so it counts for the word only if the word has no card yet.
- A wrong pick that contains the word in another form is not a forgotten word. It counts against the grammar point that the option's note is about.

Old answers are not regraded for words. They do count as grammar evidence, so the dojo starts from real history.

## How it fails

| What goes wrong | What happens | Who finds out |
|---|---|---|
| A wrong verb, person, tense or line id in `covers:` or the example sentences | The build stops and the old content stays | Whoever runs the build; the message names the file |
| An example sentence with a word that may change with the person | Warning; the sentence is still used | Same |
| A point has under 6 sentences | It stays out of the dojo, silently | Look at the build's count: "Grammar dojo: 154 sentences (…)" |
| A sentence is removed or changed later | Old answers stay in the log; the point's history is kept | Nobody needs to |
| An older `content.json` without grammar | No dojo button; everything else works | – |

## Known limits

- **Present singular and articles only**, because that is what the lessons teach so far.
- **The lessons' evidence is slightly kind.** A right answer always counts; a wrong one counts only if its option or common error has a note tied to a grammar point. Dojo answers have no such bias.
- **E lessons** are tested with made-up content only: E004 (2026-12-22) is the first written one.
- "han/hon/ni (artigt)" is shown for the third person, also when the Swedish sentence says "du (artigt)".

## Where the code is

| Part | File |
|---|---|
| Finds the sentences at build time | `scripts/lib/drills.mjs` (tests: `scripts/test/drills.test.mjs`) |
| Decides what is due | `app/src/engine/grammar.ts` (tests: `grammar.test.ts`) |
| What a lesson takes | `lessonMix` in `app/src/engine/queues.ts` |
| Fair blame | `app/src/engine/grade.ts` |
| Screens | `app/src/ui/GrammarDojoScreen.tsx`, `DrillView.tsx` |
