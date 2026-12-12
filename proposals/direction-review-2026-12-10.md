# Direction review 2026-12-10: the panel's verdict, for Edvard to decide

> **Status:** all 21 have voted (2026-12-11); the result is in §10. Your answers so far are filled in.
> **Who answered:** six experts, independently (product manager, market analyst, language-learning researcher, story editor, developer, devil's advocate). The other four experts and the 11 personas voted on 2026-12-11 (§10). All are AI role-play: opinions, not user data.
> **Evidence:** `direction-review-2026-12-10-evidence.md`; corrections to it are in §6 here.
> **How to answer:** write Y, N or ? after each line.

## 1. Verdict
**Adjust, don't change direction.** None of the six wants to drop the stories or the Swedish–Italian pair. Three things should change:
1. **The promise.** "In Swedish" is not unique. "Grammar explained from Swedish, inside one connected story" may be.
2. **The engine.** It must make the learner *produce* words, and bring grammar mistakes back.
3. **The goal.** First a great personal app that a few friends use. Public plans wait for a real test.

## 2. Before the phone test, 12–13 December (about 3 hours of Claude's work)
| ID | Fix | How sure | Y/N |
|---|---|---|---|
| A1 | **Take the two *Soldi* lyric lines out of the public build** until the copyright is checked | Verified in `.web/content.json` | **Edvard: yes. Done 2026-12-11** in the local build (not pushed). The next `npm run web` brings them back, since the source is unchanged |
| A2 | **Runaway voice:** press "Läs allt", go on, and the voice keeps reading over the next screen | Read in `LessonRunner.tsx` (`playAll`); not run | **Edvard 2026-12-11:** remove the read-all button. Each line already has its own |
| A3 | **Warn on screen if an answer can't be saved** | Developer, from code | **Edvard 2026-12-11:** yes |
| A4 | **"Vet inte" on a word's first dictation, then leaving:** the word never reaches the dojo | Developer, from code | **Edvard 2026-12-11:** yes |
| A5 | **Log the response time.** The plan promises it; the event has no field, and it can't be recovered later | `events.ts` has no such field | **Edvard 2026-12-11:** no |

Also: Android's Back button leaves a lesson without asking. Not fixed by A1–A5 (about 4 hours), so avoid it in the test.

## 3. Direction
| ID | Proposal | Y/N |
|---|---|---|
| B1 | **New USP:** *"Italian from zero for Swedes: a funny story in instalments that catches the mistakes Swedish makes you make, and brings them back until you stop."* Niche: adult Swedish beginners who want grammar explained and dislike gamification  | **Edvard 2026-12-12:** his own wording, see "B1: Edvard's promise" below |
| B2 | **Edvard's 30-minute check:** Duolingo set to Swedish → Italian. Do its explanations ever mention Swedish? If yes, B1 falls too | |
| B3 | **Friends' test:** five Swedish beginners, L001–L003, no reminders. **Pass:** at least 3 open the app on 3 or more later days. Needs L001–L003 native-checked first (changes D2, "at about lesson 20")  | **Edvard 2026-12-12:** later |
| B4 | **Freeze accounts, app stores, streaks, hearts and lire until B3 passes** | **Edvard 2026-12-12:** no; write plans now for **accounts/sync** and **streaks** (not hearts, lire, app stores) |

### B1: Edvard's promise (2026-12-12, verbatim)
> "*name of course* lär dig italienska ur en svensks perspektiv genom fyndiga historier, adaptiv repetitionsalgoritm, och pedagogiska exempel." Appen anpassar innehållet efter dina svar och lär dig rätta till misstag längs vägen på ett pedagogiskt, samtidigt som det du redan kan inte repeteras i onödan. Till skillnad från Duolingo fokuserar appen på att du faktiskt förstår språket; alltifrån uttal och idiom till grammatik och kulturen. Testa en lektion och gör din egen bedömning!

**Niche, as a thought (not to be quoted):** Swedish adults who have an interest in learning Italian and some culture, with only features that enhance the learning, but also a bit addictive if it serves the purpose. No fringes that take attention away, no unnecessary "stryka medhårs" or guilt-tripping, no repetitive over-enthusiastic celebration, but also no grey neutral app. Mild colours and an accent colour are welcome.

## 4. A smarter engine, in build order
| ID | Proposal | Hours | Y/N |
|---|---|---|---|
| C1 | **Stop the prompts giving the answer away.** 40 of 93 taught words show their own Italian in the Swedish gloss (*basta*: "nog! (*basta, grazie*…)"). Must come before C2 | 2 content | **Edvard 2026-12-11:** yes. Scrolling up to peek at a word is fine: "that counts as a repetition kind of" |
| C2 | **Production dojo in v1, with a daily cap.** Developer: 10 a day. Researcher: start at recognition stability 10 days. Simulated (§6): 10 a day gives about 280 bemästrat, 20 a day about 485, against about 67 today. (Changes "production dojo in v2".) | 6–8 | **Edvard 2026-12-11:** yes, at most **15** a day |
| C3 | **Fix which old words a lesson picks:** never-produced words jump the queue, so started words rarely return | part of C2 | **Edvard 2026-12-11:** **no, pick at random.** Built |
| C4 | **Fair grading:** a grammar slip (*parli* for *parlo*) no longer marks the word as forgotten; a multiple-choice hit no longer counts as Bra for a word that already has a card. Old answers can be regraded | 4 | **Edvard 2026-12-11:** yes. Built (old answers not regraded) |
| C5 | **Grammar mistakes come back** next day, in a different sentence. Needs a grammar tag on each exercise: cheap now (87), expensive later. (Changes "postponed to the grammar dojo".) | 8 + 3 content | **Edvard 2026-12-11: yes**, in the dojo and E lessons, a few in regular lessons. Now part of `docs/grammar-dojo.md` (the plan file was deleted 2026-12-12) |
| C6 | **Hint before the answer** on typed exercises | 4 + 3 content | **Edvard 2026-12-11:** **yes**, as grey letters in the field that vanish when you type. Built |
| C7 | **Level adaptation, later:** above 85% right, gaps are typed; below 70%, multiple choice. Too early to tune with one user | – | **Edvard 2026-12-11:** long-term plan |

## 5. More immersion
| ID | Proposal | Cost | Y/N |
|---|---|---|---|
| D1 | **Cliffhanger last.** L014's "Vem kan det vara?" is followed by exercises, reviews, 14 word cards and a dessert. Make it the last screen | small app change | **Edvard 2026-12-12:** yes, via a lesson field `ending:` (line ids moved to the last screen, after the dessert) |
| D2 | **"Lyssna om":** a passed lesson returns after 1 and 7 days, audio first, text on tap | 5 hours  | **Edvard 2026-12-12:** no |
| D3 | **"Tidigare…":** three old lines in audio open each lesson, under 20 seconds, skippable | 1–2 min per lesson  | **Edvard 2026-12-12:** yes, skippable |
| D4 | **Cut explaining narration, and let Italian narrate what it can:** 1–2 lines per chapter, known words only, Swedish on tap. A ramp to L031, not a cliff (Swedish stays the default) | about 0 | **Edvard 2026-12-11:** new idea, short-term to-do: tap the Swedish narration to see it in Italian. Cutting it: not answered  **2026-12-12:** no cut: "narration gives life to the environment and people in the story. It is essential for retention of users." |
| D5 | **The L015 letter looks like a letter**, with a plain-text button for dyslexic and weak-sighted readers | 5 min | **Edvard 2026-12-11:** yes, an image of a handwritten letter |
| D6 | **Hear what the hero hears:** one line per lesson is audio only first, as fast as Axel hears it | 2–5 min per lesson  | **Edvard 2026-12-12:** no |

**L015, before drafting:** L014 is mid-May plus "tra due settimane", so Gotland is around 30 May. The dinner is 2 June, but the trip comes in L017.

## 6. Where the panel disagrees, and corrections
- **Production dojo or more reviews per lesson?** Researcher, developer and product manager: dojo. Devil's advocate: try more reviews per lesson first. **The rerun favours the dojo** (table below).
- **Swedish narration to L030:** the researcher found no evidence that it harms. The story editor and the product manager want it trimmed.
- **Correction, simulation:** trust the direction, not the size. 61 lessons were invented, fillers left out, and memory follows FSRS's own forecast. The rerun:

  | Rerun: 71 core + 24 filler lessons, one a day, then dojo only; day 160, 703 words taught | bemästrat (2 runs) |
  |---|---|
  | Today's rules | 63–71 |
  | C3 only: started words first, 5 reviews per lesson | 106–123 |
  | C3, and 10 reviews per lesson | 171 |
  | Production dojo, at most 10 words a day | 271–290 |
  | Production dojo, at most 20 words a day | 477–495 |

  The dojo rows leave C3 out. C3 alone has a price: fewer words get any production review or exercise (about 370 instead of about 507). Still invented lessons and an FSRS-shaped memory, so compare the rows; don't read them as forecasts.
- **Correction, "87 of 87 without a grammar tag":** 50 wrong answers already point to a note.
- **Correction, guessing:** real but small.
- **Correction, learner count:** 132,921 comes from the tracker's data file, not its visible table. Unofficial either way.

## 7. Don't build (the panel's view)
Placement tests, branching stories, text that adapts to each learner, word games, streaks, hearts, lire. And nothing more from other apps until real people have tried three lessons.

## 8. Lexicommons: what to borrow (added 23:45, Claude's view; the panel has not voted on it)
Read: the Italian course and the learning engine. The app itself was not run. Numbers are in the evidence file, §7.

**Is it free to use? To learn with, yes. To copy, with strings.** The code is AGPL-3.0: publish an app containing it, and you must offer users your whole source under AGPL. The lessons and pictures are CC BY-SA. Our rule G21 already says ideas only for both, and nothing here is worth changing that for.

**Not a direct rival:** it explains Italian in English, and the example sentences I sampled are not a connected story. **But a warning:** it has 8 courses of 200 lessons, some of the grammar marked as AI-drafted. Amount of content protects nobody, so our edge has to be the story and the Swedish contrast (supports B1).

| ID | Idea | Cost (Claude's guess) | Y/N |
|---|---|---|---|
| E1 | **Tag every Italian sentence with its grammar point.** The best idea here. A missed point can then return in *another* sentence from stories already read, with few new exercises to write. They tag 1,900 of 1,904 sentences; we tag none of our 251. **Replaces C5's content work** | about 3 h (was 4–5: a script can suggest most tags) | **Edvard: yes, short-term plan; merge with the grammar dojo.** Plan: `docs/grammar-dojo.md` (the plan file was deleted 2026-12-12) |
| E2 | **Schedule grammar on the share right, not on each answer.** Their sample learner got one rule right 5,787 times out of 6,102, and it still showed "Just started", because every slip reset it. Their fix: pool the answers between reviews; 85% right = good, 70% = hard, below = again. **Design rule for C5** | 0 extra | **Edvard: good input** |
| E3 | **Blame only what went wrong.** A word-order slip says nothing about endings; a wrong ending doesn't mean the word is forgotten. **Sharpens C4** | about 2 h extra | **Edvard: add to C4** (C4 itself still needs a Y) |
| E4 | **Narration that turns Italian as you learn.** A narration line exists in both languages and shows in Italian once you know its words; tap for Swedish. The same chapter reread later holds more Italian. **Builds on D4**, and goes against §7's "no text that adapts"; I think this small version is worth it | 4–6 h + 2 min per line | **Edvard: dropped** |
| E5 | **A word-for-word line where the languages differ:** *Ho fame* → "jag har hunger". Cheap, and it serves B1 | 5 min per lesson | **Edvard: yes, as a switch at the top right of the lesson, on or off at any time.** He draws a mockup on 12–13 Dec |
| E6 | **Friends with iPhone: turn silent mode off** (for B3). Their code notes say it mutes the phone's built-in voice, which we use. Not tested by us | 0 | **Edvard: dropped** |

**One change to their idea in E4:** they put single Italian words inside sentences in the learner's own language. I would flip whole sentences only. "Luca tittar på en *pecora*" teaches the wrong article, which is exactly the Swedish mistake we want to prevent.

**Leave out:** placement test, streak, pictures, the many small games, the practice sessions with an AI.

**For the E5 mockup:** (1) hide the switch during exercises, where the line would give the answer away; (2) decide whether every line gets a word-for-word version, or only lines where the languages differ (Claude recommends the second: 251 lines is a lot, and "Ciao!" needs none); (3) Tá Falado (§9) already uses this layout: target language in bold, the close language under it, the normal translation in grey.

## 9. Worth a look
Looked at more closely on 2026-12-10 (evidence file, §8).

- **Gymglish's Saga Baldoria: the one to aspire to** (Edvard: "EXCELLENT", but it costs, its repetition isn't like ours, and it isn't adapted to Swedes). **It is not for beginners:** its FAQ says A2/B1 to C2, and a reviewer says it explains everything in Italian. So it starts where we end, and "free, from zero, for Swedes" is open ground. That strengthens B1. Careful with one claim: it does say mistakes return "in smart intervals", so our edge is repeating *every* word, not only missed ones.
- **Tá Falado** (free, Creative Commons BY 3.0 badge): a short dialogue with the day's contrast in red, a cultural note, a grammar note. Our lessons already work much like this; the red marking is what we lack.
- **Harry – gefangen in der Zeit** (Deutsche Welle): 100 episodes of about 8 minutes, the same day again and again. DW's own pages could not be read. Nothing to build; a device Edvard may want for a story.

| ID | Borrow | Cost (Claude's guess) | Y/N |
|---|---|---|---|
| F1 | **"Rättningen"** (Saga Baldoria): a character ends the lesson by going through *your* mistakes. No AI: we already have the feedback texts. Comes before the cliffhanger (D1) | 4–6 h | **Edvard 2026-12-11** likes three other things in that app: answered questions stay marked green, red or yellow; scrolling down instead of clicking through; "I don't know" (which we have). The character recap itself: not answer [2026-12-12: **no for now**]ed |
| F2 | **Save a word:** tap any word in a story and put it in your dojo | 2–3 h | **Edvard 2026-12-11: yes** ("some users may wanna save particular side words") |
| F3 | **Mark today's grammar in colour in the story** (Tá Falado), when its note is open. Needs E1's tags | 1–2 h | **Edvard 2026-12-11: "really really" wants Tá Falado's three-line layout** (TL, CL, UL). That is E5. **2026-12-12: yes, colour + underline** |

**Market size, rough guess:** 220–440 active users. Several assumptions multiplied, so only good for "hundreds, not thousands".

## 10. The vote (2026-12-11, AI opinions)
**Direction: nobody wants to change it.** Of these 15, 14 say adjust and 1 (legal) says keep. Their worry is new, though: **too much typing and too many features** (UX, Amira, Oskar, Karin).

| ID | Experts (max 4: retention, UX, teacher, legal) | 11 personas | Claude |
|---|---|---|---|
| B1 New promise | 3 yes, 1 unsure | not asked | Yes, without "until you stop": it overpromises (teacher) |
| B3 Friends' test | 4 yes | 8 yes, 3 unsure | Yes, but **7 lessons**, not 3: at one a day, 3 run out before day 7 |
| B4 Freeze accounts, streaks | 4 yes | not asked | Yes |
| C3 Started words first | 3 yes | **11 yes** | Yes, with one place of five kept for a new word |
| C6 Hint | 3 yes | **11 yes** | Yes |
| D1 Cliffhanger last | 3 yes | **11 yes** | **Yes: the clearest win, and cheap** |
| D2 "Lyssna om" | 2 yes, 1 no | 8 yes, 2 no, 1 unsure | Yes, but optional; never "overdue" |
| D3 "Tidigare…" | 3 yes | 8 yes, 3 no | Yes, skippable |
| D4 Cut narration | 3 yes | 7 yes, 1 no, 3 unsure | Yes, with Swedish on tap |
| D6 Audio first | 2 yes, 1 unsure | 7 yes, 1 no, 3 unsure | Yes, with slow replay and "Visa text" |
| F1 Character goes through your mistakes | **3 no** | 3 yes, 4 no, 4 unsure | **No:** it sours the ending and the dojo already does it |
| F3 Grammar in colour | 4 yes | 10 yes, 1 no | Yes, with underline too (colour blindness) |

**Where experts and personas differ:** F1 (experts all no, the young personas want to be teased) and D2 (UX fears a second daily queue).

**Scroll-down lesson:** 3 experts and 9 personas yes; Bengt and Oskar no, because they lose their place. Rules that fix it: the next part appears only after an answer or "Vet inte", the app reopens where you left, and ✓/✗/~ stand beside the colours. Several want peeked answers to count less. **You have decided that peeking is fine, so nothing to do.**

**Three lines:** all 14 asked yes. **Off by default**, hidden in exercises (9 personas and 2 experts; only Linnea wants it on). Top right is hard to reach with one hand (UX, Amira). Where word-for-word Swedish misleads: *vado dal medico* → "går från läkaren", *mi piace*, polite *Lei* → "hon".

**The teacher checked your sentence:** all six forms are right. *Vorrei **cantare sempre*** sounds more natural. The four rules hold; add: no *essere* past tense (*sono andato/siamo andati*), no jobs, no *piacere*, no *piove/c'è*.

**The handwritten letter (D5):** needs a "Vanlig text" button and audio. Oskar can't read handwriting; a screen reader sees no text in an image.

**Legal, important before you switch the site on:** on GitHub's free plan, Pages requires a **public** repository, which would show your notes and all source code. If GitHub asks for that, stop.

### C3 in plain words
A lesson repeats at most 5 old words. Today, words you have **never typed** always come first.
*Example:* you typed *formaggio* right last week, and it's due today. But 8 words you have never typed are waiting, and they take all 5 places. *Formaggio* isn't asked, and you forget it.
**The question:** should words you have already started go first? (Claude: yes, keeping one place for a new word.)

### C6 examples: a "Ledtråd" button beside "Vet inte"
| Question | First tap | Second tap |
|---|---|---|
| Skriv: *Jag skulle vilja ha en smörgås* | 3 ord: `V_____ __ p_____` | `Vorrei __ p_____` |
| Skriv ordet: *mjölken* | `__ l____` (the article stays hidden) | `__ latte` |
| *Luca ___ le pecore* (guardare) | lui/lei → **-a** | – |

A hinted answer counts as Svårt at best.
