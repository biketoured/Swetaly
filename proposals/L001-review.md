# Lesson 1 review: story editor + Italian teacher (2026-12-05)

> **Status 2026-12-05:** Edvard will write the stories himself; L001 is archived as an example in `content/archive/L001-example/`. The fixes in A1–A5, the load cut (bar/cappuccino/no as known words) and the hook were applied there. The reusable fixes (n-tack, glosses, specials, accepted answers and common errors) went into the shared content files.

- **What was reviewed:** `content/lessons/L001-al-bar.yaml` and its word, grammar, character and dessert files.
- **Nothing has been changed yet.** These are proposals, waiting for Edvard's own reading.
- **How to use this file:** mark each line **Y** / **N** / **?**.
- **Caveat:** both reviewers are AI. The teacher stresses that a real native speaker must still check the Italian.

## A. Real errors (both reviewers found these independently or verified them)
| # | Problem | Fix |
|---|---|---|
| A1 | **The "tack" rule is too strict.** The note n-tack and exercise e02 teach that you order with *per favore*, but "Un cappuccino, **grazie**" is a normal way to order, and Erik himself says it in c1-09. ITA cites the Open University; STO found the contradiction in the story. | n-tack becomes: "Per favore när du ber om något, grazie när du har fått det. På baren säger många också 'Un caffè, grazie' redan när de beställer." In e02, replace the wrong option *grazie* with *prego* (= varsågod), or turn e02 into the reply to "Ecco!" with *grazie* as the correct answer. |
| A2 | **Erik's home contradicts itself.** characters.yaml says he has moved to Liguria, but in c2-04 he says "Abito a Stoccolma". | c2-04 → "Abito a Stoccolma... no! Abito qui, a Camogli. Parlo un po' di italiano." Also e08 → "…abito a Camogli". This even adds a small joke. |
| A3 | **The dessert mixes two things up.** The Capuchin order is named after the hood (*cappuccio*). That the drink is named after the colour of their robes is a theory, not proven. STO checked Merriam-Webster, Geopop and Wikipedia. | "Kapucinerna fick sitt namn av luvan på kåpan, *cappuccio*. Drycken är troligen uppkallad efter kåpans bruna färg, men ingen vet säkert." |
| A4 | **Two `translate` exercises in a row** (e04, e05) break the rotation rule (G14). | Move the dictation e06 between them. |
| A5 | **The chapter 1 title gives the joke away:** "Ett glas mjölk". | → "En latte, tack" |

## B. Load: lesson 1 is too heavy (ITA)
- 15 target words × 2 memory cards = **30 new cards on day one.**
- **Proposal:**
  - *bar*, *cappuccino* and *no* become support words. Swedes already know them, which fits your known-words idea.
  - *bicchiere* moves to L002.
  - That leaves **11 target words**.
- **Challenge to decision (low priority):** in L001 only, show the verb grid for the singular persons (io / tu / lui-lei-Lei), and give the full six-person grid in L002. Reason: the story only uses singular forms.
  - Counter-point, also from ITA: the grid is lighter than it looks, because the two model verbs are visible and the learner copies the pattern.

## C. Story (STO)
- **No hook for lesson 2.** Chapter 2 ends warm but flat, and all exercises come after it, which buries any ending. Proposals:
  - Add an action line at the end, in Swedish, so it costs no Italian words: "Marta tar fram ett svart block och skriver. Erik ser ett ord: LATTE."
  - Add a closing beat to chapter 1: Marta: "E il latte?" / Erik (politely drinks it): "...Sì. Grazie."
  - Consider moving the verb-grid block between the chapters, as in the G18 template.
- **Chapter 2 title:** "Jag jobbar här" → "Lite italienska".
- **Swedish lines:**
  - c2-03: "Trevligt!" → "Trevligt att träffas!" and "Jag heter Marta" → "Jag är Marta" (ITA).
  - c2-06: "Nej, nej..." → "Nejdå…".
- **e01:** make the options Italian ("Un bicchiere di latte" / "Un caffè" / "Un cappuccino").
- **World files:**
  - log the milk gag in `running_gags`;
  - add a "voice" per character (Marta: short and deadpan; Erik: "…" and over-modest), so AI-drafted chapters stay consistent.
- **Sketch for lessons 2–5:**
  - L2, paying: a glass of milk now appears next to his cappuccino unasked: "Per sicurezza."
  - L3: the town calls him "lo svedese del latte".
  - L4, focaccia: Erik gets a hard order right.
  - L5: Erik orders "un latte" on purpose, and Marta brings coffee.
  - A slow thread: why did Erik move here? He dodges "Perché Camogli?".

## D. Italian details (ITA)
- **Accepted answers to add:**
  - e04: "Vivo a Stoccolma."
  - e05: "Parlo un poco di italiano."
  - e03 "then": "Lavoro qua."
- **Common errors to add, with feedback:**
  - "Abito **in** Stoccolma". Cities take *a*, countries take *in*. This is the most likely Swedish error here.
  - "un po' **de** italiano" (Spanish from school).
  - "Parlo poco italiano": this means something else, "I speak little Italian".
  - "lavoramo".
  - "un bicchiere latte" (missing *di*).
  - "cappucino" and "capuccino".
- **Stress note for the grid:** PAR-la-no, LA-vo-ra-no, À-bi-to. Swedes tend to say a-BI-to.
- **Notes and glosses:**
  - n-latte: add "Un caffè = en espresso". "får du" → "kan du få".
  - n-lei-formal: "med stort L" → "ofta med stort L i skrift". Add "Lei è italiano (till en man) / italiana (till en kvinna)".
  - e07: sono = "(jag/de) är".
  - italiano: add "italienare".
  - di: add "ofta oöversatt: un bicchiere di latte = ett glas mjölk".
  - prendere: add "beställa (på bar)".
  - n-bar: "bulle" → probably "brioche eller focaccia" in Liguria (unverified).
- **Verified OK by ITA:** all Italian lines are grammatical. *italiano* is correctly masculine with *Lei*. "sì / si = sig, man" is right, as are the notes on po' and on the single verb form.
