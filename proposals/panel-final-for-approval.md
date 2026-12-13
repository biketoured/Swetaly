# Panel proposals — final list for Edvard's approval (2026-12-05)

> **Status 2026-12-13:** N3 decided (Edvard): v1 succeeds when the whole panel finds the app "lagom" focused and "lagom" entertaining, fit for most adults from 15 up, and in the niche he aims for. N4 (time logging) dropped with D8. Still open: N1 (who checks the Italian), §3 (Claude recommends later/v2 for all; already on the long-term to-do list), §5 business (before a launch).

The panel had nine members: DEV, PM, MKT, RET and five personas (Karin, Jonas, Amira, Elias, Bengt).
- Round 1 produced the proposals (`panel-round1-merged.md`, deleted 2026-12-13; in git history).
- Round 2 was a vote by all nine.
- Votes are shown as **+ / 0 / −** out of 9.

**Caveat:** the panel is AI role-play. The votes show how different viewpoints argue; they are not data about real users. Real evidence starts with F1, your own two-week test.

Mark each line **Y** (approve), **N** (deny) or **?** (discuss).

---

## 1. Consensus: recommend approving as a block

| ID | Proposal | Votes | Note |
|---|---|---|---|
| A1 | Every event logged locally and used as the master record. Covers answers, time, mode, plus app opened, session abandoned, reminder ignored (RET's extension) | 6/3/0 | Basis for tuning everything later |
| A2 | Permanent content IDs | 5/4/0 | |
| A3 | Persistent storage + export/import; export always free | **9/0/0** | |
| A4 | Works offline (service worker) | 7/2/0 | PM warns of stale-cache bugs → show app version on screen |
| A6 | Fake clock + simulated learner for testing | 5/4/0 | |
| B2 | One readable file per lesson + preview mode | 5/4/0 | |
| B4 | "Also accepted" lists + "I was right" button | **9/0/0** | |
| B6 | Content made for Swedish speakers: shared Latin roots, false friends, etymology corner | **9/0/0** | MKT and PM: the moat no big app copies |
| B8 | "Now you can read this" excerpt unlocks | 8/1/0 | |
| B9 | Excerpt library built on public-domain works first | 7/2/0 | Karin: "don't let film disappear"; keep film quotes for personal use |
| B10 | Practical scenario threads early (food, family, travel) | 8/1/0 | |
| B11 | How Italians really talk (allora, dai, boh; tu/Lei) | **9/0/0** | |
| B12 | "Where is this from?" + tip to watch/listen | 7/2/0 | |
| B13 | Depth is optional and never blocks progress | 8/1/0 | |
| C1 | User controls session length: default 5 min, "one more round" shows tomorrow's extra reviews, cap optional | **9/0/0** | |
| C3 | **Drop the 10-second penalty** | **9/0/0** | Replaces the earlier decision. Response time is still logged (A1) and can be used later if the data shows it predicts forgetting |
| C4 | v1 engine = plain FSRS + re-queuing in the session. Strength, Focus/Chill weights, weakness layer and criteria are computed later from the log | 5/4/0 | Focus/Chill switch exists and is logged in v1 |
| C5 | Due reviews first, then a daily cap on new items (replaces the fixed 70/30) | 6/3/0 | |
| C6 | One definition of "known", based on FSRS stability (replaces "2 correct on separate days") | 5/4/0 | Replaces the earlier decision |
| C10 | Accessibility: font size, "repeat slowly", large tap targets; always free | 7/2/0 | |
| C11 | Speaking in v1 = record yourself, then compare with the TTS. Speech recognition is opt-in, with a clear notice about Google | 8/1/0 | |
| C12 | Speaking is always optional | 6/3/0 | |
| D1 | Honest progress screen (words known, "you can read X%") | 8/1/0 | |
| D2 | Weekly consistency ("4 of 7 days") instead of a streak | 7/2/0 | |
| D4 | "I can…" statements next to CEFR labels; never "certified A2" | 8/1/0 | |
| F1 | Test the content first: 5 lessons in plain text, 2 weeks of use | 6/3/0 | |
| F2 | 5-lesson vertical slice first, checkpoint at lesson 15 | 6/3/0 | |
| F3 | One source of truth (HANDOFF.md or project-overview.md) | 5/4/0 | **Needs your answer: see section 5** |

## 2. Accepted in a modified form

| ID | Original | Changed by the discussion | Votes |
|---|---|---|---|
| B7 | Serial story; the next chapter unlocks after the reviews are done | **Keep the serial story and drop the lock.** The story is always available; reviews come right after the chapter. 7 of 9 opposed the lock ("an energy limit under another name") | story ≈9+, lock 7− |
| B1 | Code generates exercises from sentences | **Generate drafts; Edvard approves every wrong option.** The validator rejects unapproved ones. MKT: auto-generated wrong options cause the "weird sentences" problem | 5/3/1 |
| B3 | Hand-written "why it's wrong" for every likely error | **Generate the explanation from grammar tags. Hand-write only for the mistakes that keep recurring in the log.** DEV: otherwise content cost multiplies | 6/2/1 |
| B5 | Recall first (typing by default) | **Recall first, but spoken recall counts equally, and the user can choose typing or picking.** Amira (bus) and Bengt (eyesight) objected | 6/1/2 |
| C2 | Gentle welcome back; never say "your path got longer" | **Gentle by default (capped reviews, no guilt text), but the change is logged and visible in the advanced view.** Jonas: hiding facts destroys trust | 6/2/1 |
| D3 | Goal-date forecast + "if you skip 4 days you'll forget X" | **Keep only an opt-in goal-date forecast, and drop the forgetting warning.** 6 of 9 called it "guilt in a lab coat" | 3/0/6 |

## 3. Contested: needs your decision

| ID | Proposal | Votes | For | Against | My recommendation |
|---|---|---|---|---|---|
| C8 | Placement test / test out of lessons | 3/4/2 | Jonas, Elias: no forced *ciao/grazie* | DEV, PM: no data; v1's only user wrote the content | **Later.** Allow testing out of a single lesson now |
| C9 | Audio-only, hands-free mode | 3/5/1 | Amira, Bengt, Elias | DEV: voice control plus speech recognition in a loop is expensive and fragile | **Later.** In v1, make listening exercises answerable by tapping |
| D5 | At most one opt-in reminder, about content | 6/2/1 | Most | DEV: Chrome reportedly lacks local notification scheduling, so it needs a push server (not verified) | **v2**, after checking |
| D6 | Opt-in monthly blind mock test | 3/5/1 | Elias, Jonas: the only honest basis for "A2" | Karin: "school feeling" | **v2, opt-in.** It should be the basis for any A2 claim |
| C7 | Transparency panel (FSRS numbers, why this card now), hidden by default | 3/6/0 | Jonas, Elias | DEV, PM: v2 | **v2.** Cheap once A1 exists |
| B14 | Browsable grammar reference | 5/4/0 | Jonas, Bengt, Karin | DEV, PM: v2 | **v2.** Tables can be generated from the conjugation data |
| B15 | Human voice recordings | 6/3/0 | Karin, Amira | Cost and time | **Later.** TTS in v1 |
| A5 | Paywall plumbing (`hasAccess`, tier field) | 2/6/1 | RET | PM: takes 10 minutes to add later | **Skip for now** |

## 4. New items raised in round 2

| ID | Proposal | From | My recommendation |
|---|---|---|---|
| N1 | **Who checks the Italian?** A native speaker reviews the first 5 lessons; a `checked_by` field in the content files | DEV | **Approve.** You are the learner and can't catch unnatural Italian. Do you know a native speaker? |
| N2 | Tap-to-translate on every word in A1 stories, with Swedish glosses and very short chapters | MKT | **Approve.** Frantastique's main weakness is "not for beginners" |
| N3 | Success and kill criteria for v1, e.g. "used 5+ days a week for 6 weeks, lesson 15 reached without prompting" | PM | **Approve.** You set the numbers |
| N4 | Time how many minutes each lesson takes to draft and edit | PM | **Approve.** It decides whether 50 lessons is realistic |
| N5 | Scripted spoken dialogues: the app speaks, you answer in time, the branch depends on your answer (no AI) | Elias | **v2.** It needs speech recognition to branch |
| N6 | Hosting and update strategy (HTTPS needed for the mic; new content must not break progress) | DEV | **Approve as a to-do.** Publishing needs your OK |
| N7 | Spending caps and budget alerts on all cloud services | RET | **Approve as a rule** for whenever a paid service is added |
| N8 | Payment channel (web card payment vs app-store commission) + refund policy, decided before pricing | RET | **Later** |
| N9 | Market-size check (Swedish speakers learning Italian) before any business work | MKT | **Later**, before E-items |

## 5. Business: park until after v1

| ID | Proposal | Votes | Note |
|---|---|---|---|
| E1 | Free: full A1 path, reviews, TTS, browser speech, export, accessibility, stats. Paid: A2+, packs, cloud speech, AI grading, new pairs | 8/1/0 | Direction only |
| E2 | Annual plan + lifetime per pair, no cheap monthly | 3/4/2 | Amira and Elias want monthly or a 6-month pack. Undecided |
| E3 | Weekly newsletter as a demand test | 6/3/0 | Publishing needs your decision |
| E4 | "Human-checked" positioning, sources visible | 6/3/0 | Never claim "no AI" |
| E5 | Positioning sentence "Five minutes of Italian a day that you would read even if you weren't learning" | 5/3/1 | Bengt: "five minutes" undersells it → maybe "A little Italian a day…" |

## 6. Rejected by the panel

- AI conversation partner or real speech grading in v1
- Video or TV immersion
- Leaderboards, community features, many languages early
- Hearts or energy limits, streak repair, guilt notifications, paywalled reviews, trial traps
- Analytics backend, feedback backend, 10 synthetic personas in v1 (as in HANDOFF.md)
- Labelling Focus mode "competitive" (call it Focus; Chill must not feel second-class)
