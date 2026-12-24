# Checker rules for story lessons (SLA researcher, 2026-12-06)

> **Status:** in use: the content checker has run on these rules since 2026-12-06 (scripts/lib/rules.mjs; the numbers are in scripts/checker-config.mjs, which wins where it differs from this page). Written by the panel's SLA researcher (AI). Every number goes in the config module (architecture rule 8), so it can be retuned from the logs.
> Labels: **[E]** = supported by research (abstracts or reliable summaries checked, not full papers). **[J]** = the researcher's own judgement.

## The key insight: two kinds of coverage
- 10 new words, each used at least twice, give ~20 unknown tokens; add ~3 side words and it is ~23.
- First-read coverage is then: 100 tokens → 77%, 150 → 85%, 200 → 88.5%, 250 → 91%. 95% would need ≈460 tokens; 98% ≈1,150.
- So **95–98% is impossible on first reading** of a lesson that teaches 10 words. That research is about unassisted reading; our stories are supported reading (tap-to-gloss, Swedish translations, drills between chapters).
- The 98% figure therefore applies to **re-read coverage**: after the lesson, when its new words count as known.

## Counting
- **Token:** one Italian word in a story line. Swedish narration is not counted. A multiword entry (*per favore*) counts as one item.
- **Classes:** **K** = new words from earlier lessons (path order) · **C** = known_words (cognates) · **N** = names and numbers · **T** = this lesson's new words · **S** = everything else (glossed side words).
- Glossed side words count as **unknown**. Cognates count as known, but their share is reported, with a warning above 20% of tokens (cognates are easy to recognise, harder to use: Rogers, Webb & Nakata 2015 [E]).

## Rules (block = the lesson fails; warn = must be looked at; report = information)
| # | Rule | Threshold | On violation |
|---|---|---|---|
| 1a | Re-read coverage (K+C+N+T)/tokens | L1–10 ≥ 95%; L11+ ≥ 98% | warn (threshold contested: Hu & Nation 2000; Schmitt et al. 2011; Kremmel et al. 2023) |
| 1b | First-read coverage (K+C+N)/tokens | L1–30 report; L31–50 ≥ 85%; L51+ ≥ 88% [J] | report / warn |
| 1c | Chapter B coverage, counting words drilled after chapter A as known | – | report |
| 2a | Each new word in its own story | ≥ 2 times (≥ 3 in total incl. exercises) | 0 = block, 1 = warn |
| 2b | Each new word reused in the story of ≥ 2 of the next 5 lessons | "owed words" list while drafting | report; warn when the window closes; never block |
| 2c | ≥ 2 more story appearances in lessons n+6 … n+20 | aim ≥ 8 encounters in 20 lessons [J] | report |
| 2d | New word never reused in the next 20 lessons | – | warn: "should it have been a side word?" |
| 3a | New grammar points (`g-`) per lesson | ≤ 1 | 2 = warn, ≥ 3 = block |
| 3b | New specials (`s-`), pronunciation points (`p-`) | ≤ 1 each | warn |
| 3c | Untaught forms (e.g. *ho studiato*) only as listed chunks; chunks (*vorrei, mi piace*) count as words | – | warn |
| 3d | A grammar point recurs: ≥ 3 in its lesson, ≥ 1 in the next 2, ≥ 3 of the next 10 | – | warn |
| 4 | Story length (Italian tokens) | L1–10: 40–80, ≤ 8 words/line · L11–30: 80–150, ≤ 10 · L31–50: 150–220, ≤ 14 · L51–100: 200–300, ≤ 18 [J] | warn outside; block above 1.5× the upper limit |
| 5 | Side words | ≤ 3 types; tokens ≤ 5% (L1–10) / 2% (L11+); not counted in the 10-word cap | warn > 3, block > 5 (extra lessons: no warn, block > 6); a side word in ≥ 3 lessons → warn "promote it" |
| 6 | L1–3 | 6–8 new words [J]; Italian only from T+C+N+S (side words as in rule 5; the old limit of ≤ 2 S was deleted by Edvard, 2026-12-06, L003 §5 q7); each T word ≥ 3 times; Italian narration in L1–10 → warn | as stated |

## Evidence in short
- Strong: coverage predicts comprehension (as a trend, not a cliff); repetition and spacing help; retrieval beats reading (Nakata 2017; Kim & Webb 2022); explicit grammar helps (Norris & Ortega 2000; Spada & Tomita 2010).
- About 8–10 encounters are needed for a word to last (Waring & Takaki 2003; Webb 2007; Pellicer-Sánchez & Schmitt 2010). Reading alone teaches little (Webb, Uchihara & Yanagisawa 2023), **so FSRS does the learning and the stories give context.** Coursebooks under-recycle words (Matsuoka & Hirsh 2010), which is why a checker is worth it.
- Not settled by research (all [J]): grammar points per lesson, story length, the side-word cap, 8 vs 10 words in lesson 1.

## Lesson 1 support
- Swedish narration (first-language links help adults: Lee & Macaro 2013 [E]).
- International words (*pizza, caffè, bar*) as known_words.
- One scene picture per chapter, but no pictures inside glosses (Boers et al. 2017 [E, contested]).

## Test cases
- Edvard's `drafts/L001`: the Italian intro has ~35 tokens, ~20 unknown → would fail; move it to Swedish.
- Archived L00X: 15 new words (block), ≥ 4 new grammar points (block). Spelling errors are caught as unknown words; gender/agreement errors (*una calzone, molto fame*) are **not**: the native check still has to find those.
- Archived L001 example: 11 new words, over the cap.

## Challenge to decision
Allow `known_words` that are transparent **via English** (*importante, possibile, momento*) with a `via: en` tag, counted as C but reported separately. [J, unverified]

## Calibration
Lookups per 100 tokens measure real unknown words. After ~10 lessons, compare with predicted coverage and comprehension, then retune.

## Failure modes
- Inserting or reordering lessons: recompute windows from path order.
- After the fixed path ends (free choice), rule 2 no longer applies; FSRS takes over.

## Sources
Hu & Nation 2000 (nflrc.hawaii.edu/rfl/item/43) · Laufer & Ravenhorst-Kalovski 2010 · Schmitt, Jiang & Grabe 2011 (lextutor.ca/cover/papers/schmitt_etal_2011.pdf) · Kremmel et al. 2023 (eprints.lancs.ac.uk/id/eprint/210922) · Matsuoka & Hirsh 2010 (nflrc.hawaii.edu/rfl/item/208) · Waring & Takaki 2003 (nflrc.hawaii.edu/rfl/item/78) · Webb 2007 (doi 10.1093/applin/aml048) · Pellicer-Sánchez & Schmitt 2010 (nflrc.hawaii.edu/rfl/item/207) · Uchihara, Webb & Yanagisawa 2019 (doi 10.1111/lang.12343) · Webb, Uchihara & Yanagisawa 2023 · Nakata 2017 · Kim & Webb 2022 (doi 10.1111/lang.12479) · Webb 2009 (doi 10.3138/cmlr.65.3.441) · Norris & Ortega 2000 · Spada & Tomita 2010 · Myles, Hooper & Mitchell 1998 · Rogers 2017 / Bird 2010 · Rogers, Webb & Nakata 2015 (doi 10.1177/1362168814541752) · Lee & Macaro 2013 · Boers et al. 2017.
