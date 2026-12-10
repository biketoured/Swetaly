# Grammar dojo + sentence tags: one plan

> **Status:** built 2026-12-11 and merged into main; how it works: `docs/grammar-dojo.md`. Edvard 2026-12-11: "your plan looks thorough". The hours below were Claude's guesses. First version 2026-12-10. Edvard moved the tags (E1) to the short-term plan and asked how to merge them with the grammar dojo.

## The idea
E1 (tags), C5 (grammar mistakes return) and the grammar dojo are **one feature**. The tags are its data, the dojo is its screen, and a returning mistake is how the dojo picks its next question. This fits Edvard's decision of 2026-12-10 to leave grammar mistakes to the dojo.

## Why it is cheaper than I said
My first guess was 4–5 hours of tagging. A script can suggest most of it, because the dictionary already knows that *studi* is *studiare*, present, "du" (15 of 20 verbs have their tables).

| Of 251 Italian story lines | Lines |
|---|---|
| contain a verb from the dictionary | 94 |
| contain an article (*il, la, un'…*) | 67 |
| contain a verb, an article or *non* | 137 |
| need no tag ("Ciao!", "Bene, grazie!") | about 114 |

These are text-search counts, so a few are wrong: *la* can also mean "her", and *un po'* is a set phrase.

## Build order
| Step | What | Hours |
|---|---|---|
| 1 | **Tags.** A script proposes grammar point + the word that shows it. Claude checks, Edvard skims. Unknown tag = the build stops | 3 |
| 2 | **Fair grading (C4 + E3).** Wrong ending: the grammar point gets the miss, not the word. Must come first, or the dojo learns from wrong data | 6 |
| 3 | **The dojo, two drills:** articles, and verb endings. It blanks the tagged word in a story line from a passed lesson: "Luca ___ le pecore." A miss returns next day with another line | 10 |
| 4 | **Scheduling (E2):** one review grade per grammar point, from the share right since last time, not one per answer | in step 3 |

## What could go wrong
- **Wrong drill from Edvard's list:** "put the verb in the right *tense*" can't start yet, since the lessons mostly teach the present. Start with the right *person* (*studio / studi / studia*); tense comes with the past tense.
- **Too few lines:** a point with under 6 lines would repeat itself. Edvard's example sentences (below) fill the gap; until they exist, it stays out of the dojo and the build lists it.
- **Two possible answers:** "___ svedese" could be *parlo* or *parla*. The Swedish translation must always be shown.
- **Set phrases** (*mi chiamo*) must not be drilled as grammar before they are taught as grammar.

## Where a grammar mistake returns (Edvard, 2026-12-11)
In the **dojo** and in **E lessons**. Regular lessons may also take a few due grammar points and a few due words each day, if there are any. Claude's suggestion: 3 words + 2 grammar points, so the total stays at today's maximum of 5.

## Example sentences per verb (Edvard, 2026-12-11)
**Six sentences per verb and tense, each usable in all six persons**, shown next to the verb tree, with a mark where the verb goes. His example, with two fixes by Claude:

| | Italian | Swedish |
|---|---|---|
| Written once | *[verb]* sempre cantare | [jag] skulle alltid vilja sjunga |
| io | **Vorrei** sempre cantare | Jag skulle alltid vilja sjunga |
| tu | **Vorresti** sempre cantare | Du skulle alltid vilja sjunga |
| noi | **Vorremmo** sempre cantare | Vi skulle alltid vilja sjunga |

- Fix 1: *vorre**mm**o*, double m. *Vorremo* is the future ("vi kommer att vilja").
- Fix 2: *vorrei* = "skulle vilja". "Vill" is *voglio*.
- Native check: *Vorrei cantare sempre* may sound more natural.

**Yield:** 6 sentences × 6 persons = 36 questions per verb and tense. The 15 verbs with tables need 90 sentences for the present; a script makes the rest.

**Rules for writing them**
1. The Swedish must name the person, because Swedish verbs don't change (*jag/du/vi skulle*).
2. Nothing else in the sentence may change with the person. *Sono stanco* fails (*siamo stanchi*); *Sono a casa* works.
3. The dojo draws person and sentence at random. In table order, the learner just recites the table.
4. Only persons already taught are drawn.
