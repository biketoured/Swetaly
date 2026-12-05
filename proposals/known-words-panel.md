# Words Swedes already know: who decides, and what a mark does (2026-12-05)

> **Status 2026-12-05: dropped by Edvard after reading the panel** ("it would just confuse; let's keep all"). Replaced by per-lesson `known_words` (words spelled the same in Swedish, e.g. il bar, il cappuccino). K1–K5 are not needed.

- **Edvard's idea:** words most Swedes already know are not drilled as new words. They still appear in stories in all their forms, and are glossed on tap.
- **Who answered:** 5 experts (SLA, Italian teacher, UX, PM, devil's advocate) and 5 personas (Linnea, Marco, Jonas, Peter, Bengt). The personas are AI role-play, not user data.
- **The list:** `frequent-words.md`.

## Votes
| Option | Votes |
|---|---|
| A: Edvard marks once, the same for everyone | PM (for v1), DA ("kept small") |
| B: each user scrolls through ~130 words at the start | **nobody** |
| C: Edvard's marks as the default; the user can send a word back to "teach me" | all 5 personas, SLA, ITA, UX |

**In practice everyone agrees on A as the base.** The only difference is when the user override arrives. UX and PM point out that it is on the "later" list (v2), and in v1 you are the only user and you make the list anyway.

**Why nobody wants B:**
- UX estimates that 134 words at 320 px with large text is about 30 screens and 4.5–9 minutes before the first story.
- Peter would quit, or tap at random, and a wrongly marked word is never taught.
- Linnea would mark five words and feel stupid on day one.
- SLA has evidence that learners overestimate which words they know. Yes/no self-marking needs fake-word controls to catch guessing, and even with them it isn't reliable (Laufer & Yano 2001; Mochida & Harrington 2006).

## Four refinements the experts agree on
1. **Only content words whose meaning is obvious. Never grammar words.** SLA, ITA and DA agree.
   - *che, di, a, da, ci, ne, si, cui, lo/la/li* look easy, but Swedish gives no help with them.
   - The teacher's list of "words that look easy but aren't":
     - accent pairs: e/è, si/sì, se/sé, li/lì;
     - pronoun and particle traps: ne, ci, che, mi/me, lei/Lei;
     - meanings that differ from Swedish or English: *suo* (*sua madre* = also "his mother"), *bene/buono* (both "bra"), *non … più* = no longer, *mai* = also "ever", *prima* (not "prima"), *male* (not "male"), *tempo* (also weather);
     - grammar traps: *gente* (singular), *qualche* (+ singular), *stare/essere*.
2. **Expect few words to qualify: about 10–20 of the 134.**
   - The teacher's list: no, non, in, con, per, problema, persona, famiglia, momento, grazie, grande, parte, anno, tipo, casa, tre.
   - The personas named: grazie, problema, famiglia, casa, momento.
   - The top 30 are almost all grammar words.
3. **Understanding a word ≠ being able to produce it** (SLA cites Laufer & Goldstein 2004).
   - A Swede reads *problema* without trouble, but writes *la problema*; it is *il problema*.
   - Marco: "my ears know almost every word, my hands don't".
   - So a mark should skip the **understanding** step, not the production check.
4. **A word marked known needs its own status** (SLA, ITA, DA).
   - Otherwise it can never reach ● Sitter, which is your single definition of "known" (W1/W2).
   - Or it reaches ● without ever being checked, which breaks W1.

## Decisions for Edvard
| ID | Question | My recommendation |
|---|---|---|
| **K1** | What does an x in `frequent-words.md` mean? Your message says both "words Swedes already know" and "words that should NOT be removed". | **x = "most Swedes already know it: don't drill it as a new word."** Please confirm. |
| **K2** | What happens to a marked word? | **One check, then done (DA's design):** <br>• it never goes through the "new word" flashcard steps; <br>• the first time it appears in a checked production format (e.g. typing *il problema*), a correct answer puts it straight at ● Sitter, and a wrong one gives it a normal card; <br>• this costs ~1 exercise per word, avoids drilling, and keeps "known" honest. |
| **K3** | Rule: never mark grammar words (articles, prepositions, pronouns, particles)? | **Yes.** The validator can enforce it from the word type (`pos`). |
| **K4** | If a marked word is looked up twice, does it automatically get a normal card? | **Yes.** The lookup itself still gives no rating; it only switches the word from "known" back to "learn". Note: this touches the decision "lookups are neutral", so it needs your explicit OK. |
| **K5** | The user override ("Lär mig detta ord" on the word pop-up or in Dina ord): v1 or v2? | **v2**, as already listed (todo: "I already know this"). In v1 you are the only user and you set the list. |

## Small details from the panel
- **Jonas:** mark one meaning, not the whole word. *tempo* = time is easy; *tempo* = weather is not. The word list already allows separate entries per meaning.
- **UX:** if the override comes, it is one button of at least 44 px on the word, with an icon and the text "Kan redan". Never a swipe, never a whole row you can tap by accident while scrolling.
- **PM, a kill check:** if you often tap glosses on marked words, the list is too generous.
