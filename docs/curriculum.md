# Curriculum: lessons 1–100 (2026-12-06)

> **Renumbered 2026-12-08** (Edvard): a lesson's number is its place in the course; core lessons are **L**, fillers/extras **E** (E004, E007 … E097). Pattern: L001–L003, then a filler every 3rd slot up to E061 and every 4th up to E097; slot 100 is core. 71 core + 29 fillers. Mapping old → new: L004→L005, L005→L006, L006→L008, L007→L009, L008→L011. Fillers are written later, and only shown to a learner who has passed the lesson before them (repetition only, all words familiar).

**Source of truth:** `content/curriculum.yaml` (all 100 slots and the 49 grammar points with what each requires). The full table, readable: `npm run pages` → `build/pages/index.html`.
**Status:** built by Claude from verified research, as Edvard asked ("no approval checkpoint, but check the order against verifiable sources"). He can change anything; the checker re-verifies the order after every edit.

## Shape (Edvard, 2026-12-06)
- **100 lessons = 71 core + 29 filler** (L011 became core on 2026-12-07; it was 70 + 30). The 71 core lessons reach **A1**. Core: 10–15 new drilled words from L012 (8 in L1–3, ≤ 10 to L011) and ≤ 1 new grammar point. Filler: no new words (unfamiliar ones are side words) and no new grammar; a stand-alone side story that recycles earlier words. Core lessons are done first. Fillers are done later, and they are detached from the main stories, so a user who is flawless and never needs repetition will not miss any story.
- **Arcs:** L1–11 are stand-alone. **Narration is in Swedish up to L030** (Edvard, 2026-12-09: "we need a wider vocab before narrating everything in italian"). From L032 it stays Swedish with a few short Italian lines for small things (a trial); from L100 on, more and more in Italian (Edvard, 2026-12-26). **Update (Edvard, 2026-12-06):** the first 5–7 lessons follow **Axel**, 19, on an interrail trip, who gets stuck in Italy longer than planned and grows curious about the country. Each lesson is still a stand-alone story (new place, new people). Another story takes over later; the lesson is not decided. Then the five arcs take turns in runs of 2–4 core lessons: Roger (from L12), students (L17), hotel in Rome (L27; Edvard moved its start to L020 on 2026-12-20), a bikepacker (a later story, no slots yet; Edvard, 2026-12-20), Sicily (L36), road trip (L56) (numbers after the 2026-12-08 renumbering). **Update (Edvard, 2026-12-07):** Axel replaces the road trip as story #4 (L001–L006 are its start; the road-trip runs from L54 are now labelled Axel), and **Jacob** (34, Italian-American, on a motorbike, exploring his roots) is story #6, from L008; in L009 he meets Axel in Verona. Core L008–L009 were swapped with the fillers (now L011–E004). How the six stories share the remaining slots is not decided yet: Edvard picks each lesson's arc (2026-12-20); the arc tags in curriculum.yaml are the old plan. Each arc gets 10–14 core lessons and a finale in L98–100.
- **New-word budget:** 10–15 per core lesson from L012 and none in extra lessons, so at most about **1 000 drilled words** over the course (Edvard, 2026-12-22). The ceiling in curriculum.yaml is 1 019.

## How the order was decided
1. **First pass** (research file deleted 2026-12-21, in git history): 9 sources: Nuovo Espresso 1/2, L'italiano all'università 1, ICoN A1, Il nuovo affresco italiano A1, Duolingo, CILS A1/A2, CELI 1, the Pavia acquisition sequence.
2. **Independent check** (research file deleted 2026-12-21, in git history): **13 course indexes** (adding Dieci, Chiaro!, Al dente, Bravissimo, Via del Corso, UniversItalia, Italiano Plus, Nuovissimo Progetto italiano, Volentieri, Nuovo Contatto) and **8 exam or institute syllabi** (CILS, CERT.IT, CELI Impatto, PLIDA, the joint CLIQ A1 syllabus, Genoa, Padova, IIC Seoul). Every placement is backed by a precedence count, e.g. "articulated prepositions before the passato prossimo: 10 of 10 courses".
3. **Logic:** each grammar point lists what it needs (`requires`). The checker blocks any lesson that introduces a point before its prerequisites (tested: swapping the two passato-prossimo lessons is caught).

## Where the evidence is strong, and we follow it
essere first; -are → -ere → -ire; modals, *c'è*, *mi piace*, reflexives, time/days and articulated prepositions all **before** the passato prossimo; the passato prossimo at about two-thirds of A1 (here L64); the **imperfetto is not A1** (only *era / c'era* for understanding, L92).

## Where sources disagree, and what we chose
| Point | Evidence | Our choice and reason |
|---|---|---|
| *c'è / ci sono* | 7 early vs 5 mid/late | **Early (L27)**: corrects the first pass; needed to describe rooms and villages |
| Possessives | 8 before vs 5 after the passato prossimo | **Before (L41–42, with family)**: Swedes drop the article (*mitt hus* → *la mia casa*) and need the longest exposure |
| *mi piace* | grammar point mid-course in all books | **Chunk: place open** (removed from L8 by Edvard on 2026-12-08: "krystat"; it was L9, then L8), system in L33: the stories need it early (Edvard named it) |
| essere vs avere in the passato prossimo | 13/13 teach both in one unit; learners overuse *avere* | **Separate lessons, 4 lessons apart (L66, L70)**: one point per lesson, but close enough that *avere* doesn't become a habit |
| lo/la/li/le | 6 after vs 5 before | **After (L80), mostly for understanding**: CILS and CERT.IT treat them as receptive at A1 |
| Imperative | inside A1 in 6/9 books, CILS, CELI; A2 in CERT.IT | **Inside A1 (L87–91)**, near the end, as most books do |
| *stare* + gerund | A2 in most books; A1 production in Genoa | **Included (L62)**: very useful in stories |

## Reference exam: an open question for Edvard
"A1" means different things: **CILS A1** requires the passato prossimo with the right auxiliary and the imperative; **CERT.IT A1** neither (accurately); **CELI Impatto A1** the imperative but no passato prossimo. The curriculum follows **CILS A1, the strictest**, so the claim holds for all three. Edvard can relax this.

## Honest limits
- **Volume:** 100 lessons × 8 minutes ≈ 13 hours of lessons. A classroom A1 course is 60–90 hours (IIC Seoul: 30 hours for the second half of A1 alone). Reviews outside lessons (FSRS) add time, but "A1 after 100 lessons" means **A1 grammar and core vocabulary covered**, not a certified level. Word count (784) is at the floor of A1 (Milton 2022: 500–800 words cannot go beyond A1; Duolingo: ~800 per level). See `proposals/word-lists.md`.
- **Not accessible:** the Profilo della lingua italiana (the official inventory; print only). It is covered indirectly through CELI, CLIQ and CERT.IT, which cite it.
- **AI research:** two agents read the sources; their counts were not re-checked by a human. The source links are in the two proposal files.

## Choosing words for a lesson
- Core words for L1–10 came from the teacher's list (played out; in git history). Its lesson split was a starting point; the slots here move some points (e.g. articles before *avere*).
- Later lessons: pick from the De Mauro *fondamentali* (~2,000 most common words; internal reference only, copyright) that the topic needs, in frequency order. Kelly's "A1" is a frequency band from a web corpus (it rates *pane* B1), so it is only one vote. See `proposals/word-lists.md`.
- The PLIDA A1 "defining" topics (food and drink, shopping and paying, transport) are all covered by L57.

## Changing the curriculum
Edit `content/curriculum.yaml` (move a grammar point, change an arc, add a requirement) and run `npm run check:content`. A block means the order is broken; the message names the lesson and the missing prerequisite.
