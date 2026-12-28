# Long memory: decisions and rules

Current facts only. When one changes, rewrite the line.

## The pilot (Edvard, 2026-12-26)
- Seven lessons and three extras (E004, E007, E010). Only he uses the app; the Italian one is for friends and maybe later the public. The two may drift apart.
- He knows a few phrases, but the course starts from zero words. He reads the alphabet fluently, so there is no alphabet lesson and no Latin-letter version. He types with the phone's Greek keyboard, so the app has no Greek keys of its own.
- Lessons will be rewritten, so a lesson may depend on earlier ones only through its words and its grammar point.
- More stories later, on the mainland and on islands. The ship's route follows the days he studies and has nothing to do with where the stories play out.
- Look: sea and mountains. The pictures are drawings made for the app; his photos are only in the Italian one.

## Typed answers (Edvard, 2026-12-28)
- Be very kind to accents (he calls them apostrophes): a missing one is always light green, also in πώς, πού and ή. Never red; yellow only when a written accent makes another word. An apostrophe typed as an accent counts as the accent.
- Wrong letters over the whole answer: 1 = light green, 2 = yellow, 3 = red. Spelled by ear is never worse than yellow.
- Another Greek word or form stays red (έχει for έχεις), and so does any wrong letter in a word of 2–3 letters. Known forms are those in the course, so this guard grows with the lessons. Code: `app/src/engine/answer.ts`. The Italian app's checker is separate and unchanged.

## The ship, the islands and the map (Edvard, 2026-12-27)
- A hundred islands, also little-known ones. No animations. The design was left to Claude together with design agents.
- Wind comes from a finished lesson (also a repeated one), an Uttal lesson, or ten answers in the three dojos together on one learning day (`dojoWind` in `app/src/engine/config.ts`). "Vet inte" and "Kan redan" count, undone answers don't.
- Fixed route in `content/islands.yaml`; the build stops unless there are exactly 100. The log keeps island ids, so the order can change without losing progress (`tools/islands/README.md` says what must be recalculated).
- The object words are a bonus: never counted as met, never in the Dojo. Names of islands ahead are shown; their cards are not.
- The map shows what the Italian one does (Story, Namn, Städer, the exercise) plus Öar. Mount Athos is explained but never asked for: it isn't one of the 13 regions.
- The numbers are measured from satellite data and differ a little from official ones, so the app says "ca".

## The web page
- Public repo **biketoured/hellenized**, only the built app, served at https://biketoured.github.io/hellenized/. Claude pushes it only when Edvard asks: a normal `git -C C:/Ego/Hippolangus/greek/.web push` works (Git Credential Manager; with prompts switched off it fails). Afterwards compare the live files with the build; it takes about a minute.
- `greek/.web` is a git folder of its own, not a branch of the private repo as the Italian site is, so a mistyped push can't publish the source. Its commits use GitHub's no-reply address.
- It can't be a folder inside the Italian site: that app's offline worker answers every page load under its own address.
- The two apps share the address biketoured.github.io, and with it the phone's storage. So every storage name in the Greek app must differ from the Italian one (`hippolangus-greek`, `hippo-greek-design-draft`).

## Stories
- **Serifos** (`content/world/serifos.yaml`): Alexander, Eleni, her boat η Γοργόνα, her father barba-Nikos. **Olympos** (`olympos.yaml`): yiayia Sofia and the goat Δίας, for the extras.
- **The thread that pays off in L009:** the mermaid who asks if King Alexander lives. L001 plants it: Eleni says his name on the radio, and it goes silent.
- **Running gags:** ναι sounds like nä, όχι like okej; his name in three forms; he never reaches Santorini.
- Named speakers are shown in Greek letters (Αλέξανδρος), unnamed ones in Swedish (Kvinnan). The Swedish narration says Alexander and Eleni.

## Content rules
- Up to L003: at most 8 new words, each at least 3 times in the story, 40–80 Greek words, at most 8 in a line. After that up to 10 new words. The numbers are in `scripts/checker-config.mjs` and come from the Italian course.
- Narration in Swedish. Every line has `cl:` (word for word, hyphens where one Greek word needs several Swedish ones).
- Notes are written for a Swede, in plain spoken Swedish, with something to remember. Nothing in them may read like AI.
- An exercise asks only for what the story has shown. A wrong option never has the same text as a right option in the same lesson (the test that plays the lessons picks by text).
- A dessert says in `source:` what was read, and what wasn't.
- A form that fits two persons (*είναι*) is drilled without naming the person.

## How the Greek is checked today
- Accents and look-alike Latin letters: the checker, every time.
- Spelling: against the Greek Hunspell dictionary (npm `dictionary-el`, 829,000 forms), in a temporary folder. It is GPL and 19 MB, so it isn't in the repo.
- Whether a sentence sounds natural: nobody yet.
