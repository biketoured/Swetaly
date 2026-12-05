# Inspiration repos: what the panel proposes to borrow (2026-12-05)

- Sources: ulangi, zmaj and hsknest (facts in `repo-review-digest.md`).
- Nine agents reviewed the digest and the screenshots. The personas are AI role-play, so this is a range of opinion, not user data.
- No code can be reused (all three are GPL/AGPL); everything below is an idea.
- Mark each line **Y** (approve) / **N** (deny) / **?** (discuss).

---

## 1. Borrow in v1: broad agreement

| ID | What | From | Who supports it | Effort |
|---|---|---|---|---|
| R1 | **Story reader:** serif reading text; tapping a word opens a bottom bar with the word, its meaning, a grammar note for that form ("vegetables (gen.)") and audio. Our additions: the Swedish gloss and an etymology link. Mark only glossed words, because a dotted line under every word is noise | Zmaj | All 9: "the best screen in all three apps" | S |
| R2 | **Lookups and extra practice are logged as separate events (`lookup`, `exposure`), never as reviews.** Reading never counts as a pass or a failure. A woven-in old word gets no FSRS rating | HSK Nest | DEV, PM, MKT, RET, Jonas | S |
| R3 | **Visual direction:** HSK Nest's warm paper background with one accent colour (Karin suggests terracotta or Venetian red), plus Zmaj's reading typography. Constraints: <br>• darker grey for small text <br>• touch targets ≥ 44 px <br>• light/dark switch <br>• the accent is not reused as the error colour <br>• **no streak counter at all**, not even "0 days" | Both | All 9 | S |
| R4 | **Today card:** one big button, with the load shown in **minutes** ("≈8 min · 2 stories · 12 reviews") and an adjustable number of new words per day. Backlog numbers ("475 waiting") are hidden by default and shown in the advanced view | HSK Nest | All 9. Karin and Amira: hide backlog numbers. Jonas and Elias: they want them, via a switch | S |
| R5 | **Themed path sections** with a one-line description per lesson ("Out and about: asking the way, the bus") and "Up next" | Zmaj | PM, MKT, RET, Karin, Bengt, Elias | S |
| R6 | **The day starts at 4 a.m.** This affects FSRS day counts and the 1–3-day "I don't know" window | Zmaj | DEV, RET, Amira | S |
| R7 | **Review caps:** at most N due reviews per lesson, plus a daily cap. Zmaj uses 3 per lesson and 30 per day. Protects returning users from a wall of reviews | Zmaj | DEV, RET | S |
| R8 | **Self-grading with four plain buttons** and arrow keys on the computer. **No swiping in v1**: accidental swipes, and it needs a gesture library | HSK Nest (adapted) | DEV, Bengt, Jonas | S |
| R9 | **One build script for content:** YAML in, then app data plus exports out, with a check that they always agree. IDs are never derived from the text (Zmaj's own warning: editing a meaning reset everyone's progress) | Zmaj | DEV | S |
| R10 | **Test that importing a corrupted or malicious backup file fails safely** | Zmaj | DEV | S |
| R11 | **Tag each story with its base words in v1**, so the "% of this story you know" figure (90–98% band) can be shown in v2 | HSK Nest | DEV, PM, MKT, RET, Karin | S now, M later |

## 2. Decisions for Edvard

| ID | Question | Panel view | My recommendation |
|---|---|---|---|
| Q1 | **One FSRS memory state per word, or one per direction** (recognise vs produce)? | Everyone who answered says **per direction** (DEV, PM, MKT, RET, Jonas). "Recognise but can't produce" is the market's top complaint | **Per direction.** Rules: <br>• the production card starts only once recognition is stable, so the daily load doesn't double <br>• "known" counts the *production* state <br>• low-value words get a recognition card only |
| Q2 | **How much should self-ratings count?** | PM, RET and Elias: people over-rate themselves ("tired, I'll just tap Knew"). Amira likes self-rating because it works one-handed | Log every rating with its source (`auto` vs `self`). In v1, FSRS uses both. In the vocabulary round, prefer words that weren't already checked automatically in the same lesson. Weighting later |
| Q3 | **"Stories are never locked": does it mean never gated by reviews, never behind a paywall, or both?** | RET asks this. It clashes with the earlier idea of paid "story packs" | **Never gated by reviews (decided).** For the paywall, the A1 path stays fully free; A2+ lessons (including their stories), cloud speech, AI grading and new language pairs are paid. Decide later, before any launch |
| Q4 | **"Your words" overview**, grouped New / Growing / Solid / Mastered / Trouble, tap for details | Karin: "a little garden". Elias: honest and measurable. Amira: "looks like a patient chart". Bengt: "a wall of bubbles" | **v2.** A plain list showing learned words only (not 499 empty bubbles), in its own tab, never on the Today screen |
| Q5 | **Pressure-free practice that never changes the schedule** | Principle: everyone yes. Arcade games such as "Word Ninja": PM, MKT and RET say it's a side quest; Amira, Bengt and Elias like the idea of playing | Keep the principle in v1: re-reading old stories counts only as exposure. **No games for now.** Revisit later |

## 3. Avoid (consensus)
- Zmaj's hearts, lives, coins, streak flame, streak freeze, mascot, and daily quotas ("Do 40 tasks", "Study 20 minutes", "a lesson with no mistakes").
- Any streak counter.
- Swipe grading in v1.
- Arcade side games.
- An ads-plus-"pay to remove ads" model.
- A mandatory account.
- A server-only design.
- A hand-written FSRS: use a library (ts-fsrs, license still to check).
- Ulangi's doubling scheduler.
- Taking Tatoeba or Zmaj content wholesale.
  - Tatoeba is the source of the "weird sentences" complaints; usable only as hand-checked candidates, with attribution.
  - Zmaj's CC BY-SA means anything adapted from it must carry the same license.

## 4. Business note (RET)
- Zmaj's model (ads, pay to remove them, mandatory account) makes the free tier worse on purpose, which betrays the niche.
- HSK Nest's €10/month (about 115 SEK) sells hosting, not content. Monthly-only plans retain worst.
- RET keeps its earlier proposal: annual plus lifetime.
- Parked until business decisions.
