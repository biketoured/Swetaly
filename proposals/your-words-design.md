# "Your words" (Dina ord): panel design for v1 (2026-12-05)

> **Status: approved by Edvard 2026-12-05.**
> - **W1:** self-rating can take a word only to ◑. After that, the word leaves the vocabulary round and appears only in checked formats; ● needs a checked correct production answer.
> - **W2:** 21 days.
> - **W3:** words that only appear in stories are not added, unless the user adds them by hand.
> - **W4:** the minimal detail screen.
> - **W5:** "il libro – boken", with no parentheses after an 11–0 persona vote.
> - The decisions are recorded in `docs/architecture.md` §3, §4 and §6.

- **Edvard's brief:** combine all three Q10 fixes:
  - (a) strength follows the production card;
  - (b) a fill icon and group headings, with colour as decoration only;
  - (c) list only the words the learner has met, plus a "still ahead" line.
- **Who answered:** all 10 experts. UX led; the other nine gave short views from their own angle.
- **How to use this file:** mark each line **Y** / **N** / **?**.
- **Who said what:** DEV developer, PM product manager, MKT market analyst, RET retention, ITA Italian teacher, SLA language-learning researcher, STO story editor, UX UX/accessibility, LEG legal/privacy, DA devil's advocate.

---

## 1. Proposed design

### 1.1 Groups follow the production card, using stability

| Icon | Swedish / English | Rule (each number is a config setting) |
|---|---|---|
| ● | **Sitter / Solid** | production stability ≥ 21 days. This is the app's single definition of "known". |
| ◑ | **Växer / Growing** | a production card exists, stability < 21 days |
| ◔ | **Förstår / Understood** | the meaning is stable (recognise stability ≥ 7 days); production not started or still being learned |
| ◯ | **Nya / New** | met, but recognise stability < 7 days |

- **Stability, not the current recall chance.**
  - Stability (S) is roughly how many days until the chance of recall drops to 90%. It only changes when you answer.
  - The recall chance falls every day.
  - Grouping by recall chance would make words drain down the list during a holiday. That is guilt by design (RET), and Duolingo's decaying strength bars are the known example (MKT).
  - Supported by: DEV, SLA, RET, MKT, UX.
  - **This matches what is already decided.** project-overview §7.1 says "known" is based on stability, and a break only brings a bit more repetition, with no separate penalty. (UX thought there was a conflict; I checked, and there isn't.)
- **The thresholds 21 and 7 are conventions, not research.**
  - 21 days is what Anki calls "mature", and Anki's own forum says nothing is special about 21.
  - SLA suggested 30 for ●. No study settles the cut-off.
  - Both live in config, so they can be changed later and replayed over the log.
- **"Förstår" rather than "Känner igen".** SLA: the it→sv card tests whether you can recall the meaning, which is more than recognising the word. (UX proposed "Känner igen"; PM and RET similar.)
- **No "trouble" or "weak" group, and no red** (UX, RET, PM).
  - A lapse already lowers stability, so the word quietly drops from ● to ◑.
  - Red is already the "wrong answer" colour, so a red word would read as a failure mark.
  - Words that keep failing (leeches, G15) appear only in Edvard's content-problem list, never to the learner.
- **"Met" = the first graded answer or "I don't know"** for that word (DEV, UX). Taps and reading don't count: one tapped word would otherwise land on the list. Grammar-point items (Q7) are never listed.

### 1.2 Icons and colour
- **Icons:** drawn as SVG in `--text`, contrast 16.7. Not Unicode characters, because ◔ may be missing from the phone's font (UX, DA). Screen readers skip the icon and read the group name instead.
- **Colour is decoration only:** a 4 px bar on the left of each group.

| Group | Light | Dark |
|---|---|---|
| Sitter | `--green-mid` | `--green-light` |
| Växer | `--yellow` | `--yellow` |
| Förstår | `--sage` | `--sage` |
| Nya | `--sky-deep` (keeps "blue = new") | `--sky` |

### 1.3 Rows and order
- **Row:** icon; line 1 the Italian word in semi-bold, with its article; line 2 the Swedish gloss.
  - The whole row is one tap target, at least 48 px tall.
  - The two lines always stack, so the layout survives 200% text.
- **Group order:** Sitter → Växer → Förstår → Nya.
- **Inside a group:** A–Z, ignoring the article (*la casa* sorts under c).
  - STO suggested sorting by the chapter where you met the word instead. I recommend A–Z, which is easier to scan, with the chapter shown on the detail screen.
- **Headings** stay in place while scrolling, show a count, and open or close.
  - All groups start open up to 30 words in total; above that they start closed.

### 1.4 The "still ahead" line
- One muted line at the bottom: **"455 ord till kommer i senare lektioner."** / "455 more words come in later lessons."
- When everything has been met: "Du har mött alla ord i kursen."
- No percentage, no "left", nothing that counts debt (RET, UX).

### 1.5 Tapping a word: a small detail screen
- The word large, plus a speaker button.
- 1–2 meanings.
- In words: "Förstår: säker" and "Säga själv: växer" (or "inte påbörjad än").
- **The story sentence where you first met the word, with its chapter** (STO, MKT). Duolingo removed this from its word list and users missed it.
- The contrast note, if the word has one.
- A ⚑ "Något fel?" flag.
- Wording after a drop: "Repeteras snart", never "glömd".
- **Left out of v1 (PM):** numbers such as stability and number of lapses, search, filters, and "practise this word". These belong to the transparency panel (C7, v2), so the list doesn't become a second review mode.

### 1.6 What one entry is (ITA; every Italian example needs native review)
- **Nouns** always come with their article: *il libro*, *la casa*.
  - Where *l'* hides the gender, write it out: *l'acqua* (femininum).
- **Irregular plurals** are shown: *l'uomo – gli uomini*, *la mano – le mani*.
- **Verbs** are shown as the infinitive. The form actually met is shown under it: *essere* (sono = jag är).
- **Fixed expressions** are one entry each: *avere fame – vara hungrig*.
- **Homographs** are separate entries with separate strength: *la pesca* – persika / *la pesca* – fiske.
- **Swedish gloss:**
  - 1–2 meanings, with no abbreviations (no "ngt");
  - verbs with "att": *parlare – att tala, att prata*;
  - nouns in bare or definite form: still open, see Q-W5.

### 1.7 Dark mode
- Page `--black`, text and icons `--white` (18.1).
- Muted text uses `--gray`, not `#7A7260`. I measured #7A7260 on black at **3.96, which fails**; `--gray` is 5.69. (UX said 5.78; my figure is 5.69, which still passes.)

### 1.8 Data and safety (DEV, LEG)
- The group is one function of the two cards, tested with a fake clock.
- New event types: `reset`, logged whenever a card is reset. Without it, recomputing from the log would bring old progress back.
- Merged or split words: a `replacedBy` map that the validator checks, so progress isn't lost.
- Each word stores a `source` / `licence` field (LEG). Glosses are written by us, not copied wholesale from a dictionary or list, which can be protected under Swedish database law (URL 49 §).

## 2. Decisions for Edvard

| ID | Question | Panel view | My recommendation |
|---|---|---|---|
| **W1** | **Can a word reach ● on self-ratings alone?** | DA, SLA: no. Under your Q9 decision a word can reach ● from the vocabulary round only. If "I don't know" is pressed on it, it never drops, because that is neutral (Q8). This list is where both effects add up on screen. | Keep Q9 as decided, but **● needs at least one automatically checked correct production answer** (typed in an exercise). Self-rated words stop at ◑ until then. Your own argument ("the exercises check the same words") then shows on screen. |
| **W2** | **Threshold for ● / "known": 21 or 30 days of stability?** | UX: 21 (the Anki convention). SLA: 30. Neither is research-based. | **21** to start. It's a config setting, so it can be replayed over the log later. |
| **W3** | **Do words only read in a story count as "met"?** | DEV, UX: no, otherwise every tapped or read word floods the list. | **No.** Met = the first graded answer or "I don't know". |
| **W4** | **The detail screen: minimal in v1?** | PM: no detail pages at all in v1. UX, STO, MKT: a simple one with the story sentence. | **The minimal version in §1.5.** The story sentence is the part only we can offer. The numbers wait for v2. |
| **W5** | **Swedish gloss for nouns: "bok" or "boken"?** | ITA: "boken" mirrors *il libro*. Dictionary convention is the bare form, "bok". | **"bok"** (dictionary form). The article is already visible in the Italian, and this way glosses for nouns and adjectives look the same. Your call; it affects every content file. |

## 3. Noted risks (no decision needed now)
- **A word can look strong while its forms are weak** (DA). Example: *parlare* shows ● while *parlo* and *parli* keep failing in the verb grid. After 4 weeks, count such cases in the log.
- **"Still ahead" changes when content is added or removed** (DA). That's acceptable, because the wording says "in later lessons", not "left".
- **Is the list used at all?** (PM) There is no screen-view event yet. Suggestion: log when the list is opened. If Edvard opens it less than once a week after 4 weeks, it gets no more investment.
- **Very long list** at 300+ words. Groups start closed. Search is a likely v2 item.
- **Inflated "known" counts lose trust** (MKT): users have complained about this on LingQ and Clozemaster (forum posts, anecdotal). Avoid the word "mastered", and never add "Förstår" words to the headline "known" count.
