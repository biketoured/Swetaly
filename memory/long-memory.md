# Long memory — lasting facts and decisions

Append only. Mark superseded entries with **[SUPERSEDED yyyy-mm-dd: reason]** instead of deleting them.

## Project facts
- 2026-12-05: Hippolangus is a phone app for language learning. First pair: Swedish → Italian. First user: Edvard. He has never built an app before.
- 2026-12-05: Dev machine: git 2.53 is installed, with a global identity configured. Node.js v26.14.0 and npm 11.21.3 were installed the same day via winget (an admin prompt appeared). The GitHub CLI (gh) is not installed.
- 2026-12-05: A new terminal may need a restart, or a PATH reload, before `node` is found.
- 2026-12-05: Speech recognition facts (checked):
  - Chrome for Android has "partial" Web Speech API support (caniuse), and there is no official language list.
  - An unsupported language gives a `language-not-supported` error.
  - `expo-speech-recognition` does not work in Expo Go; it needs a development build.

## Decisions (with reasons)
- 2026-12-05: **Edvard writes the stories; Claude adapts everything else** (exercises, glosses, words, notes, timing) to the story and his recommendations. Tool: `content/templates/lesson-builder.md` (markdown) → Claude builds the YAML. Claude's own L001 is archived as an example (`content/archive/L001-example/`, both formats). Reason: Edvard's own voice and ideas in the stories.
- 2026-12-05: **No global "known words" list in A1** (Edvard dropped his idea after the 10-member panel: "it would just confuse; let's keep all"). Instead each lesson lists `new_words` (drilled) and `known_words` (same spelling as Swedish, e.g. il bar, il cappuccino: shown, glossed, never drilled); every other story word is a support word. Grammar words are never known_words. An A2 reduction is a long-term idea.
- 2026-12-05: **The dictionary (`content/words/`) no longer says which lesson a word belongs to;** lessons declare it. New grammar files: specials (`s-`, customised grammar snippets) and pronunciation (`p-`). Edvard's own double-consonant note (vas/vass ≈ casa/cassa) is `p-double-consonants`.
- 2026-12-05: **Repo structure approved** (Edvard: "Sounds awesome, let's start!"). Three kinds of files kept apart: plan (docs/, proposals/, memory/), content (content/, YAML only, Edvard's workspace), code (src/ with a pure `core/` engine; imports flow core ← data ← features ← app, enforced by ESLint). Based on Bulletproof React (MIT). Reason: content is the bottleneck and must be writable without code; the engine must be testable alone.
- 2026-12-05: **The content test is written directly in the YAML lesson format** (option A, taken from "let's start" after Claude recommended it). Reason: one piece of work tests both the lesson and the format.
- 2026-12-05: **v1 scope = about 50 lessons at A1.** Long-term target: about 100 lessons to A2. Reason: a narrow, testable first goal.
- 2026-12-05: **Must be testable on the computer like a phone app.** Reason: Edvard has no app-building experience and wants a simple test loop.
- 2026-12-05: **Inspiration: Anki (efficiency) and Le Monde's *Fantastique* (story-driven lessons).** Pictures only, no video, because of budget. The app's own design must not copy *Fantastique*.
- 2026-12-05: **Content comes from Edvard plus joint research.** He supplies excerpts and quotes he likes; story-driven lessons are central.
- 2026-12-05: **More grammar than typical apps, taught through patterns.** Signature exercise: the verb trio (two verbs conjugated, the user conjugates the third). Easy levels use same-pattern trios (parlare/comunicare/sognare); harder levels use mixed-pattern trios (parlare/aprire/correre). Edvard will specify how it adapts to level.
- 2026-12-05: **Peculiarities = etymology and word-building facts** (e.g. intensifiers: Swedish *jätte-*; Italian *-issimo*, *stra-*).
- 2026-12-05: **Audio via computer-generated speech (TTS).** Speaking exercises use "say it aloud, then compare". Reason: free, and good enough for v1.
- 2026-12-05: **Tolerant answer matching** (accents and small typos accepted but flagged), similar to Duolingo and *Fantastique*.
- 2026-12-05: **FSRS (Anki's algorithm) schedules reviews.** Words are the top priority; grammar uses it too where it makes sense.
- 2026-12-05: **"Rubber band" pacing.** Brief lessons that sample the material, with little repetition when answers are right; wrong answers bring the item and related grammar back more often. Default mix about 70% new / 30% review, adjusting to the error rate.
- 2026-12-05: **Level-up needs about 5–6 criteria**, one of which is vocabulary mastery. The exact criteria are open (see todo).
- 2026-12-05: **Fixed path first, then free choice** among a set of lessons once the basics are known.
- 2026-12-05: **Focus and Chill modes.** Focus: answers weigh more in both directions. Chill: answers weigh less. Reason: answers given with full concentration reflect true knowledge better.
- 2026-12-05: **One language pair now, built so more pairs can be added later.**
- 2026-12-05: **Paywall later and generous; no paywall in v1.** The design should allow adding one later.
- 2026-12-05: **"No fake dopamine" is not absolute.** Some motivating elements will be added; their design comes later.
- 2026-12-05: **Make content cheap to produce.** Edvard sees an easy content workflow as the pivotal part of the code design.

- 2026-12-05: **A2 goal reworded.** "A focused learner who answers mostly right reaches A2 in about 100 lessons." Reason: a fixed guarantee conflicts with rubber-band pacing.
- 2026-12-05: **Mastery = two correct answers on separate days**, with no wrong answer in between. Reason: same-session repeats only show short-term memory.
- 2026-12-05: **A1 word list ≈ 500 words.** Reason: popular CEFR guides cluster at A1 ≈ 500–700 and A2 ≈ 1,000–1,500; research tests give higher, recognition-based figures. Sources are in project-overview.md section 7.2.
- 2026-12-05: **Old words come back woven into other questions** where possible, not only as separate flashcards.
- 2026-12-05: **Answer strength.** Chill mode reduces it; more than 10 s on a multiple-choice or grammar question reduces it; the "I don't know" button gives 0. Claude designs the scale.
- 2026-12-05: **Edvard has an Android phone.** He wants real speech recognition if it works for Italian.
- 2026-12-05: **Inspiration app is Frantastique** (Gymglish, also sold as "Learn French with Le Monde"). Edvard had written "Fantastique".
- 2026-12-05: **Working rule: when unsure of a fact, check real sources briefly before stating it.** (Edvard's request.)
- 2026-12-05: **Edvard doesn't want to spend hours on setup.** Prefer the route with the least setup.

### Panel outcome (2026-12-05), approved by Edvard
- 2026-12-05: **USP: content made for Swedish speakers.** Shared Latin roots (fönster/finestra), false friends, grammar compared with Swedish. Reason: big apps explain through English and cannot copy this cheaply. Panel vote 9/9.
- 2026-12-05: **Foundation first, layers later.** v1 engine = plain FSRS + in-session re-queue + a local log of every event. Answer strength, Focus/Chill weighting, the time factor and the 5–6 level criteria are moved to the long-term to-do. They will be tuned on the logged data and applied backwards over it. Reason: weights can't be calibrated without observations.
- 2026-12-05: **The 10-second penalty is dropped.** Response time is still logged. Reason: it punishes slow, careful or interrupted learners (panel 9/9).
- 2026-12-05: **One definition of "known", based on FSRS stability.** Reason: avoids two parallel truths; FSRS already models forgetting over time.
- 2026-12-05: **No hostage-taking, no guilt.**
  - Export, reviews and accessibility stay free.
  - The story is never locked behind reviews.
  - No "you'll forget X" warnings.
  - Edvard's reasoning: a week off is already "penalised" naturally, because FSRS discounts knowledge over time, which brings a little more repetition before A2.
- 2026-12-05: **Test the content before the code.** 5 lessons in plain text, used for 2 weeks, timing how long each lesson takes to write.
- 2026-12-05: **HANDOFF.md was written by another tool**, not by Edvard or Claude Code. Its contents are input to be reviewed, not decisions.

### HANDOFF.md review (2026-12-05), approved by Edvard
- 2026-12-05: **project-overview.md is the single plan.** HANDOFF.md's technical parts moved to `docs/architecture.md`; HANDOFF.md is marked superseded but kept.
- 2026-12-05: **Evaluation is a mix of self-evaluation and automatic checking.** Self-evaluation where the app can't check reliably (vocabulary reveal, speaking); automatic checking for everything else.
- 2026-12-05: **Lesson anatomy.**
  - Each lesson has a theme or area.
  - It contains 1–2 short story chapters (like Frantastique), each followed by exercises: grammar, speaking, writing, multiple choice, listening.
  - It ends with a vocabulary round: hidden translation → Reveal → self-rating → FSRS.
- 2026-12-05: **Accents: a missing accent is never wrong.**
  - Meaning-changing pairs (e/è, da/dà, si/sì…) count as Hard.
  - Mild cases (perche, città, verrà) count as Good, with a flag.
  - A wrong accent direction (verrá) is treated as mild.
- 2026-12-05: **"I don't know" is neutral.** It does not lower the FSRS memory estimate; "Again" does. The exact mechanics are still to be confirmed.
- 2026-12-05: **Content is written in YAML** and compiled to JSON. Reason: easier to edit by hand, allows comments.
- 2026-12-05: **Excerpt licenseStatus:** `personal-only` / `public-domain` / `licensed`. A public build excludes `personal-only`.
- 2026-12-05: **The first slice includes stories and an excerpt**, not only flashcards. Reason: they are the USP and must be tested first.
- 2026-12-05: **Code goes in a private GitHub repo from the start.**
- 2026-12-05: **A "flag this exercise" button writes a note to the event log.** There is no separate feedback system.
- 2026-12-05: **Edvard knows a handful of Italian speakers** who can check content during the process.
- 2026-12-05: **The tech route is a PWA. Node.js v26.14.0 LTS was installed via winget.**

### Session design (2026-12-05), decided by Edvard
- 2026-12-05: **"I don't know" mechanics.**
  - It never lowers the FSRS memory estimate.
  - The item is always due again within the next 1–3 days: a learned item keeps its memory state; a new item does not stay "new" but is scheduled into that window.
  - Every press is logged.
  - Known risk: it can be used to dodge "Again". Check this in the log later.
- 2026-12-05: **Every lesson mixes lesson-specific content with FSRS-due, repetition or random elements.**
- 2026-12-05: **Lessons take about 8 minutes** (replaces "about 5"). Each lesson has two very short stories or one medium story, with the activities around them filling the rest. Every activity has an **ET (expected time)**, from conventional estimates and good guesses. The session builder fills about 8 minutes using ET.
- 2026-12-05: **One section, immediate feedback, for now.** Edvard might later switch to a Frantastique-like feed with three sections: lesson, speaking with an AI bot, and feedback on the lesson. Kept in the long-term to-do.
- 2026-12-05: **GitHub repository: https://github.com/biketoured/Swetaly.git** (private).

### Repo-review outcome (2026-12-05), decided by Edvard
- 2026-12-05: **The panel's repo proposals (R1–R11) are approved overall.** Story reader, lookups logged separately, the paper look, the Today card in minutes, themed sections, the 4 a.m. day start, review caps, plain grading buttons, one build script, the corrupted-backup test, base-word tagging.
- 2026-12-05: **Tap-a-word:** a soft-coloured dashed underline; tapping shows the 1–2 most common meanings. **A lookup is free and neutral** (no FSRS effect).
- 2026-12-05: **Etymology is a fun-fact box inside lessons**, not a main feature.
- 2026-12-05: **The 70/30 new/review split stays as the default**, shifting toward review for users who get more wrong.
- 2026-12-05: **No timer and no answer strength for now.** Hidden or removed until the basics work. Response time is still logged silently.
- 2026-12-05: **Self-ratings count the same as automatically checked answers**, with a weighting setting in the config for later.
- 2026-12-05: **Practice that never changes the schedule:** yes to the principle (re-reading old stories counts only as exposure); no games for now.
- 2026-12-05: **Paywall scope of the stories:** not decided yet; Edvard: "no need to decide yet".
- 2026-12-05: **Colour palette is Edvard's own** (green / stone / soil / red / sky family). It is in docs/architecture.md §9a with measured contrast ratios.
- 2026-12-05: **Never put local paths containing the Windows username into repo files.** A push was blocked by the safety check for exactly that reason.

- 2026-12-05: **Two FSRS memories per word**, one for recognising (finestra → fönster) and one for producing (fönster → finestra). Reason: it fills a weak spot of other apps, the complaint "I recognise it but can't produce it". The production card starts once recognition is stable; "known" counts production.
- 2026-12-05: **"Your words" list in v1.**
  - Learned words are coloured from red (weak) to green (strong); unseen and new words are blue.
  - Accessibility: red/green alone can't be read by colour-blind users (the most common type), so each word also shows a text label or symbol for its state.

- 2026-12-05: **The UI is translatable from day one.** All interface text goes through translation keys, with a language switcher; English and Swedish to start. The UI language is a separate setting from the learning pair. Reason: adding translation later means touching every screen.
- 2026-12-05: **Panel expanded to 21 members** (10 experts, 11 personas), saved as reusable Claude Code agents in `.claude/agents/`, with a shared charter in `panel/charter.md`. Edvard wants all members used in the next task.

- 2026-12-05: **UL + TL model.**
  - The user picks a UL (user/interface language) and a TL (target language). The app is entirely in UL + TL, as in Frantastique.
  - UL can be changed at any time, and the interface switches immediately. TL is Italian only for now.
  - Starting ULs: English and Swedish. Explanations, translations and glosses follow the UL.
  - Consequences, flagged to Edvard:
    - every translation, gloss and explanation must exist in both ULs, roughly doubling that part of the content work;
    - the Swedish-specific contrastive content (the USP) only applies when UL = Swedish.

- **Repo round 2 facts (2026-12-05, from the panel; see `proposals/repo-review-2-digest.md`):**
  - impara-italiano: code MIT, content and audio CC BY-SA 4.0. Treat its content as reference only; adapting it would force our content to be BY-SA (LEG). DEV: its code is not worth porting.
  - Edge TTS audio (impara) has unclear commercial rights; pre-rendered audio, if ever, uses paid Azure voices. v1 uses browser voices only.
  - Tatoeba sentences are CC BY: usable with per-sentence credit; their audio is not.
  - Chrome on Android reportedly gives unreliable word-level TTS `boundary` events, so read-along highlights by sentence in v1 (to verify on the phone).

- **Round-2 repo decisions (Edvard, 2026-12-05):**
  - Approved: undo (G1), typo guard (G2), contrast notes written per UL (G3), and read-along by sentence, double-consonant listening, six-person verb grid, two-layer backups.
  - **Q6: v1 content is Swedish only.** The `en` field exists but stays empty; English UI falls back to Swedish content. Reason: Edvard is the only v1 user and writing is the bottleneck. English may become the default later.
  - **Q7: mistakes repeat through ONE scheduler.** A wrong grammar or sentence exercise becomes an FSRS item for its grammar point, repeated with a sibling sentence. Reason: avoids a second scheduler (DA, PM).
  - **Q8: "I don't know" stays neutral,** also for learned cards. Check the log after 4 weeks.
  - **Q9: self-evaluation stays for vocabulary** (both directions). Reason: the same words are also checked automatically in exercises. The SLA researcher's warning (self-ratings correlate ≈0.47 with measured performance) was heard and set aside.
  - **Q11: flag = `--yellow-soft` box, `--text` text, ⚑ icon in `--soil`.** Picked by Claude; Edvard may change it.
  - **Q12: same-pattern verb trios use only verbs that truly agree, spelling included** (parlare/abitare/lavorare). c/g spelling rules go in grammar notes.
  - **Q13: every lesson ends with a "dessert"** (fun fact or quote, as in Frantastique). Film/song clips are long-term because of rights.
  - Q14 dialogues: long-term. Q15: Edvard tests impara-italiano on his own. Q16: write a v1 list and a "not" list.
  - **All G1–G21 approved** ("all that I have not dismissed nor mentioned"). G18 template adjusted by Claude: dialogue slot removed (Q14), chapter B 60→90 s, dessert 30 s; total ≈7.5 min.
- **"Your words" decisions (Edvard, 2026-12-05; `proposals/your-words-design.md`):**
  - Groups by FSRS **stability** (changes only on answers), never daily recall chance: a break must not drain the list. ● Sitter / ◑ Växer / ◔ Förstår / ◯ Nya. No red, no "trouble" group.
  - **W1: self-rating can only take a word to ◑.** Then the word leaves the self-rated vocabulary round and appears only in checked formats; ● needs a checked correct production answer. Edvard's reasoning: self-rating boosts or lowers, but full mastery requires using the word correctly.
  - **W2:** ● = production stability ≥ 21 days (Anki convention, config setting) = the single definition of "known".
  - **W3:** "met" = first graded answer or "I don't know"; story-only words are not added unless the user adds them by hand.
  - **W4:** minimal detail screen (word, audio, meanings, story sentence, flag). No numbers in v1.
  - **W5: "il libro – boken"**: nouns with article, Swedish gloss in definite form, no parentheses (Edvard proposed parentheses, personas voted 11–0 against, Edvard had delegated the choice to that vote).
  - Free browser voices for testing; voice choice for a public app is decided before launch.
- **[SUPERSEDED 2026-12-05 by Q6 above]** the earlier note that every translation, gloss and explanation must exist in both ULs in v1.

### Superseded
- **[SUPERSEDED 2026-12-05: lessons are now about 8 minutes]** Sessions of about 5 minutes.
- **[SUPERSEDED 2026-12-05: replaced by the FSRS-based definition of "known"]** Mastery = two correct answers on separate days.
- **[SUPERSEDED 2026-12-05: the 10-second penalty was dropped; answer strength moved to long-term]** Answer strength with a >10 s reduction.

## How things work
- (nothing built yet)

## Lessons learned
- 2026-12-05: **Frequency lists.** Raw lists can be downloaded directly: FrequencyWords 2018 it_50k (OpenSubtitles; spoken) and wordfreq large_it.msgpack.gz (merged written + spoken; decode with @msgpack/msgpack). Lists rank word FORMS; group them into dictionary words before use. The scripts live only in the scratchpad (temporary).
- 2026-12-05: **Commit messages.** Windows PowerShell 5.1 corrupts quotes inside native-command arguments (`git commit -m` with an apostrophe failed). Write the message to a file and use `git commit -F <file>`, or use the Bash tool.
- 2026-12-05: **Python is not installed** on the dev machine (the `python` command opens the Microsoft Store). Use Node or the editor tools for scripted edits.
- 2026-12-05: **Re-measure agents' numbers before passing them on.** In repo round 2 the UX agent's contrast figures were right (red vs green-mid 1.10, yellow on paper 2.11), but its suggested fix (`--soil` on `--yellow-soft`) measured 3.89 and fails WCAG 4.5. Script pattern: a 10-line WCAG contrast function run with `"/c/Program Files/nodejs/node.exe"`.
- 2026-12-05: **Background agent output files were empty (0 bytes).** The reports arrive only as hand-back messages in the conversation, so read them there; don't rely on the `.output` files.
- 2026-12-05: **Content format check.** A throwaway script (js-yaml 4 in the scratchpad) parsed all content files and confirmed for L001: every story word found in the word list (67 tokens, 0 unknown), no duplicate IDs, all referenced notes exist, verb-grid answers equal the generated -are forms, ET 480 s. This script is the seed of `scripts/validate-content` once the app skeleton exists.
- 2026-12-06: **"node is not recognized" in Edvard's VS Code terminal** right after the winget install: the Machine PATH has `C:\Program Files\nodejs\`, but VS Code was started before the install, and its terminals inherit the old PATH. Fix: fully restart VS Code, or call `& "C:\Program Files\nodejs\node.exe"`. Added to tools/speech-test/README.md.

## Phone test results, OnePlus 12 / Chrome 158 (2026-12-06; one phone, one listener)
- Secure context on localhost via USB port forwarding: OK. One Italian voice (it_IT, on device), 92 voices in total, Swedish voice present.
- Double consonants, blind test: 10/10 at rate 1.2 (chance 1/1024). Pairs drawn: casa/cassa, fato/fatto, caro/carro, pena/penna; sono/sonno and papa/papà not drawn. Supports G7 in v1.
- Read-along: start/end events fired for all 4 sentences (2.4–3.4 s each). 0 word-boundary events → sentence-level read-along OK; word-level highlighting needs pre-rendered audio (v2).
- Recognition it-IT: 4 of 8 attempts gave the target "un cappuccino per favore". Edvard says the other 4 were deliberately wrong; they came back as other Italian words at confidence 0.88–0.97 ("un alieno per favore", 0.97). So the transcript can tell right from wrong for him, but confidence says nothing about pronunciation. Rule: compare the transcript tolerantly with the target; a mismatch shows "I heard: …" and offers retry or self-rating, never marks wrong. Unknown: false mismatches for learners with a strong Swedish accent. sv-SE not tested.
- Share: canShare true, but sharing a .json file gave NotAllowedError. Hypothesis: Chrome on Android only shares certain file types. A .txt button was added for a retest (pending).
- Persistent storage: refused (expected for a page that is not installed; retest after PWA install). Quota ≈ 10.7 GB. Backups (G11) matter.
- **Run 2 (same day, same phone):**
  - **Double consonants:** 10/10 at rate 1.0. This run drew sono/sonno, pena/penna and casa/cassa as well. Over both runs it is **20/20**, and every pair except papa/papà has been heard.
  - **Read-along:** same as run 1, start/end for all 4 sentences, 0 word-boundary events.
  - **Recognition it-IT:** "con cappuccino", "in un cappuccino", "on cappuccino" and "un cappuccino per favore", at 0.90–0.97. Only 1 of 4 is exact; the short article *un* is the part that gets misheard. Unknown whether Edvard said all 4 correctly (asked).
  - **Recognition sv-SE:** "en cappuccino tack" and "Kan jag få en cappuccino tack" were transcribed correctly (0.94).
  - **Share:** .json failed again (NotAllowedError) and .txt shared fine. **Confirmed on this phone:** Chrome Android shares .txt but not .json, so backups must be shared as a .txt file containing JSON.
- **Decision 2026-12-06: speech recognition is matched strictly.** Edvard confirmed that in run 2 he said the sentence correctly only in the attempt that came back exact; the others were a deliberately strong Swedish accent, which should not count as correct. So the short-word tolerance I had proposed was dropped. Exact match after normalising, or an accepted variant; confidence ignored; a mismatch shows "Jag hörde: …". Still open: may a mismatch lead to self-rating, and do speaking results feed FSRS.

## Lesson-authoring decisions (Edvard, 2026-12-06)
- **100 lessons in total, all planned now** (not 50 + later).
- **A curriculum/progression map comes first**, built from established curricula; lessons are drafted from it.
- **At most 10 new drilled words per lesson.**
- **Core words:** from the frequency list (proposals/frequent-words.md) plus common phrases (mi piace, per favore, certo …).
- **No single cast. Five story arcs plus side stories:** (1) Roger, a Swede who wants to move to Italy and, as the course progresses, moves to and lives in a small village in Abruzzo; (2) two students in a student city (like Matteo and Silvia); (3) a hotel in Rome; (4) someone on a road trip through Italy; (5) a couple living in Sicily. Plus small stand-alone side stories on a topic, as in Frantastique. Edvard's draft `content/drafts/L001` already starts Roger's arc.
- **Pizzeria Sorpresa (L00X) goes to the lesson archive for now.**
- **Review panel per lesson: 7 agents, 4 experts + 3 users.** Which ones: to be agreed.
- **File layout left to Claude** ("find the most efficient"): wants all grammar collected in one place, all desserts in one place, and each lesson's content together.
- **Review page: read-only one-page scroll layout** (like the phone test page) to start.
- **Native-speaker check: Edvard handles it himself**; not part of the workflow.
- **Follow-up answers (Edvard, 2026-12-06):**
  - 100 lessons is the expected outcome; "70 lessons for A1" plus "30 filler lessons" outside the 5 main stories. (Whether lesson 100 ends at A1 or reaches A2: asked.)
  - Arcs run flexibly 2–4 lessons in a row, depending on the plot. Lessons 1–5/10 are mostly stand-alone stories, because the arcs need more context and words.
  - Side stories: more often in the beginning, when a topic suits, and when the learner has a lot to repeat.
  - Reviewers: 4 experts (Italian teacher, story editor, SLA researcher, devil's advocate) + Linnea in every lesson + 2 rotating personas.
  - Narration in Swedish in lessons 1–10; dialogue in Italian.
  - Pizzeria Sorpresa: version C put into L00X and the draft archived in `content/archive/L00X-pizzeria-sorpresa/` (commit ca70c5d). Edvard had made no edits to C.
- **Scope and mandate (Edvard, 2026-12-06, later the same day):**
  - **70 lessons with new material reach A1. 30 filler lessons have few new words** and mostly recycle words already taught. So the whole course targets **A1**, not A2.
  - **The curriculum needs no approval checkpoint.** But its order must be checked against **verifiable sources**, and the logical order (what depends on what) must be right. Spend time on it.
  - **Claude may work on its own from now on.** Never edit files or folders outside `c:\Ego\Hippolangus`. Internet searches are allowed, within reason.
  - So temporary files go to `.scratch/` inside the project (git-ignored), not the system temp folder.

## Lesson workflow and tooling (built 2026-12-06)
- **The loop** (`docs/lesson-workflow.md`, skill `/lesson-loop`): 1 Claude's idea → 2 Edvard's wishes → 3 draft + checker + 7 reviewers → 4 Edvard answers questions → 5 refined draft → 6 Edvard's feedback → done. One work file per lesson, `content/drafts/L0NN.md` (template `content/templates/lesson-workfile.md`); the lesson itself is `content/lessons/L0NN.yaml`. Never overwrite Edvard's text in a work file (§2, "Svar:", §6).
- **Reviewers per lesson:** teacher, story editor, SLA researcher, devil's advocate, Linnea, plus personas (2n−1) and (2n) counted round over amira, bengt, elias, johan, jonas, karin, marco, oskar, peter, saga.
- **Checker** (`npm run check:content`, thresholds in `scripts/checker-config.mjs`): every Italian story word must be new in this lesson, taught earlier, a cognate (`known_words`), a name/number, or one of ≤ 3 side words; anything else blocks. Multiword entries count as one item. Exit 0 = no block, 1 = block, 2 = unreadable file. `npm run pages` builds `build/pages/` (atomic swap); `npm run serve:pages` serves it on 127.0.0.1:8766. `npm test`: 10 tests.
- **Dependency:** js-yaml 4.3.2, pinned exactly; Node ≥ 22, ES modules.

## Curriculum (built 2026-12-06)
- `content/curriculum.yaml` is the source of truth; reasons in `docs/curriculum.md`. 100 slots: 70 core (≤ 10 new words, 8 in L1–3; ≤ 1 grammar point) + 30 filler (≤ 3 new words). Budget 784 drilled words.
- Order verified against 13 course indexes and 8 exam/institute syllabi (`proposals/curriculum-verification.md`); each grammar point lists `requires`, and the checker blocks a point taught before its prerequisites.
- Aligned with **CILS A1**, the strictest A1 exam (past tense with the right auxiliary + imperative). Open for Edvard to relax.
- Honest limit: ≈ 13 hours of lessons vs 60–90 classroom hours for A1; claim "A1 grammar and core vocabulary covered", not a certified level.
- **Word lists:** Kelly's Italian "A1" is only a frequency band (rates *pane* B1); De Mauro's NVdB *fondamentali* is the best filter but all-rights-reserved. Both internal reference only, never committed (legal panel to confirm).
- **Agent web downloads:** the WebFetch tool saves fetched PDFs automatically under Claude's own project folder in the user profile (outside the repo). Not chosen by us; told to Edvard 2026-12-06.

## Lesson decisions
- **L001 (2026-12-06):** Edvard kept the idea "Ciao eller buongiorno?" but moved it from a bus stop ("felt Swedish") to **the train station in Vicenza**. Characters Axel (young Swede), Teresa (elderly local), Luca (her grandson) in `content/world/side.yaml`. Dessert: *ciao* < Venetian *s-ciavo* (Vicenza is in Veneto). Lesson: Italian settings over Swedish-feeling ones.
- **Superseded (2026-12-06):** "Edvard writes the stories, Claude builds the YAML" (2026-12-05 workflow) is replaced by the lesson loop Edvard asked for on 2026-12-06: Claude proposes and drafts, Edvard steers at steps 2, 4 and 6. Edvard can still write a story himself at step 2. (Raised by the devil's advocate in the L001 review.)
- **L001 review lessons (2026-12-06):** Swedish spelling approximations of Italian sounds mislead (tj = [ɕ], dj = [j], kj = [ɕ]); use English anchors (church, John) and let the audio carry the sound. Register notes must cover all du-forms (ciao, come stai?, e tu?), not just ciao, and say that the older person offers ciao. Speaking in L1–3: listen-and-repeat with the text shown, not an FSRS review (pending Edvard's Q3). Dessert facts: read the primary dictionary (Treccani) before writing dates.
- **L001 answers (Edvard, 2026-12-06):**
  - **Q1, the Axel thread:** the first 5–7 lessons follow **Axel, 19, on an interrail trip**, who gets stuck in Italy longer than planned and grows curious about the country. Each lesson stays a stand-alone story. Another story takes over later; the lesson is not decided. Recorded in `content/world/side.yaml` `threads`.
  - **Q2, the ending:** Teresa's *ciao* confuses Axel; the doors close before he answers; she smiles and waves; he realises she now sees him as a friend because he helped her. So Axel never answers *ciao* to her.
  - **Q3, speaking:** lessons 1–5 judge speaking very lightly. Listen-and-repeat with the text shown, not an FSRS review, self-rating after a mismatch. The checker enforces it (`lightSpeakingUpTo: 5`).
- **L001 done (2026-12-06):** Edvard: "Great story, very realistic and funny", no further changes. **His old Roger sketch (`content/drafts/L001`, no extension) is to be ignored** (Edvard, 2026-12-06); it disappeared from disk and was never committed. The Roger arc will start from the world file and the teacher's notes.
- **Trenitalia strike rules (verified 2026-12-06 on trenitalia.com, "treni garantiti in caso di sciopero"):** regional trains are guaranteed on weekdays 6:00–9:00 and 18:00–21:00 (holidays 7–10 and 18–21); national trains only from a list. A train already running reaches its terminus "se questa è raggiungibile entro un'ora dall'inizio dell'agitazione"; otherwise "il treno può fermarsi in una delle stazioni precedenti". Used in L002.
- **Polite Lei, history (2026-12-06, secondary sources):** from the late 1400s, via *la Vostra Signoria* + a 3rd-person feminine pronoun; banned by the regime in 1938 (January–April), wrongly seen as Spanish, with *tu* among comrades and *voi* to superiors (Molinelli citing Raffaelli). The Spanish origin is disputed.
- **Review lesson (L002):** check continuity against the previous lesson's last line (time of day, place), and check real-world mechanics (strikes, trains) against official sources before writing a plot around them.
- **Address forms (Edvard, 2026-12-06, L002):** "An older man would probably say tu to a backpacker." So older characters may use *tu* to young travellers, while the young one keeps *Lei* until offered *tu* (the one-way rule). Recorded in `n-lei-polite`.
- **L002 done (2026-12-06).** Native input via Edvard: a mother (about 35) also says *tu* to a backpacker. Edvard chose a trimmed -o/-a note with the plural behind "Läs mer" (the new `more` field on notes and specials). The checker's ≥ 3-uses rule may be relaxed with a logged reason when forcing a word sounds unnatural (*Lei* in L002, on the teacher's advice).
- **Axel's schedule (Edvard, 2026-12-06, L003 review):** "Axel had much air in his schedule, the Formula-1 is two weeks away." This is his reason to say yes to the vineyard (his own choice, not the strike).
- **F1 and harvest facts (verified 2026-12-06 by web search):** the 2026 F1 calendar has Zandvoort 21–23 Aug, **Monza 4–6 Sep** and Madrid 11–13 Sep (formula1.com). In Veneto the early grapes (Pinot Grigio, Chardonnay) are picked in late August or early September; Garganega (Soave) in mid or late September, sometimes earlier in hot years (Regione Veneto, winenews, the trade press). With Monza two weeks ahead, L003 is around 20 August and the family picks early grapes.
- **Review lesson (L003):** a word drilled in only one fixed phrase (*non capisco*) doesn't teach the rule, so show it with ≥ 2 other verbs (SLA, devil's advocate). A running gag must grow each time, not repeat (story editor). The hero must make the choice himself, not be carried by others (story editor, devil's advocate). Cite only sources about the thing itself (the dmnes.org "Soave" entry was about a given name).
- **Page builder (2026-12-06):** grammar `table` blocks accept their own `headers`; unnamed roles (bambina, papa, mamma) get Swedish labels in `build-pages.mjs`, not in the world file, because a world-file name would count as a name token in all stories.
- **L003 answers (Edvard, 2026-12-06):** q1 the F1 race is **Monza** (4–6 Sep); Axel travels in mid-August. q2 the vineyard lasts "one and a half lessons" (L003 c2 + L004 is the likely reading; to confirm). q3 keep *passare del tempo*. q4 the girl is **Giulia**, named in L004. q5 the tedesco gag stays once per Axel lesson; L003 ends with **la nonna** in the door of the house on the hilltop, not with the socks. q6 no dinner hook: L004 opens with an afternoon of work in the vineyard, and Axel realises there will be a dinner in the evening. q7 checker rule 6 ("≤ 2 side words in L1–3") **deleted**; rule 5 (≤ 3 types, ≤ 5% tokens) is the limit.
- **Lesson learned (L003 step 5):** Edvard's own story edits often add untaught words (*nostra casa, io ho, lui, da*). Run the checker on his literal edits first, keep a copy of them, then fit them to the rules and list every deviation with its reason, so he can choose. Watch for gloss slips that change the family (Chiara's "min pappa").
- **Procedure review (2026-12-06):** 6 panel members reviewed the lesson loop after L003; the merge is in `proposals/procedure-review-2026-12-06.md` (decisions D1–D9 for Edvard). Verified there: the 2026-12-05 "5 lessons, 2 weeks" test was never run; checker rules 1c, 2c, 3c and 3d are documented but not coded; coverage and side share are the same number (coverage = 1 − side share); the accent grading had drifted from `docs/architecture.md` §5.
- **Lesson learned (accent grading):** *e* for *è* is `result: accent-meaning` (Hard), never a full error (architecture §5, decided 2026-12-05). Claude had broken this in L003-e06 on a reviewer's word, and L002-e06 had the same problem; both were fixed 2026-12-06. Check a reviewer's advice against decided rules before applying it.
- **Lesson learned (L004 step 5, 2026-12-06):** Edvard's editor can save an older copy of a work file over Claude's newer version. Before editing a work file, run git diff on it; to find his real edits, diff his file against the version he started from (here the step-3 commit), not against the latest one. Keep his copy in .scratch/.
- **L004 answers (Edvard, 2026-12-06):** numbers 0–20 go to a later lesson (placed in L008, the bar); L005 = the dinner (first half), then Axel joins a backpacker on a hiking trail through the vineyard toward Verona, where he meant to go next; the tedesco gag is **not every lesson** ("it would be too much"), next at the L005 dinner.

## 2026-12-06: lessons from the L005 review
- **The checker must not shape the Italian.** "Che cos'è?" was blocked because `linkLine` split *cos'è* only after rejecting *che*; Claude changed the Italian to "Che cosa?", which means something else at an object (teacher). Fix the checker, not the line: elided words are now split before multiword matching (`scripts/lib/content.mjs`, test "linkLine on the real dictionary").
- **Verify claims about one's own exercises.** Claude's §3 said four exercises were new sentences; only one was (SLA reviewer). Check each item against the story lines before writing such a claim.
- **Exercises must not contradict the story they follow.** L005-e05 marked "nonna" wrong right after the nonna asked to be called nonna; 6 of 7 reviewers caught it.
- **Check geography when a character travels.** Livigno → Verona does not pass a vineyard east of Verona.
- **Possible later improvement (Edvard, L005 §5 q2: "Keep it like that but put in the memory as a potential improvement later"):** the closing line of L005, "Italienskan har gjort honom till en i familjen.", tells what "Ciao, nonna!" already shows (story editor, Saga, devil's advocate), and L001 and L004 also end on a "now he understands" line. Since step 5, L005 c1 also ends on "en känsla av tillhörighet", so the idea is said twice in one lesson. Revisit when the Axel thread is reviewed as a whole.
- **Edvard's style, seen in L005 (2026-12-06):** he wants dinners and scenes to flow ("staccato … make a couple ends meet"), family-friendly hints rather than explicit drinking, no "Italians only drink wine" caricature, and richer Italian (ecco, ancora) even past the word cap. The cap and side-word limits then need a decision (L005 §5 q6; D6b).

## 2026-12-06: after L001–L005
- **L001–L005 are done** (Edvard: "I am done with the 5 first lessons"). All five YAMLs stay status: draft until the native check.
- **"e" (och) counts as a known word** (Edvard: "an easy word that most swedes kind of know about"). Content rule 5 (grammar words are never known_words) keeps its list in `scripts/checker-config.mjs` (grammarWordPos), with a named exception list `knownGrammarWords: ['w-e']`. Add to it only on Edvard's word.
- **Edvard on the indefinite article:** "Una and uno is easy for swedes so I do not think it needs to be taught." Not yet decided what that means for g-indef-article (curriculum slot L008); raised with him 2026-12-06.
- **Fillers are written later** (Edvard edited `docs/curriculum.md`, 2026-12-06): "Core lessons are done first. Fillers are done later, and they are detached from the main stories, so a user who is flawless and never needs repetition will not miss any story." `content/curriculum.yaml` still places fillers at fixed slots (L006, L007, L010…); whether the slot numbers change is open.

## 2026-12-07: the stories change
- **Axel replaces the road trip as story #4** (Edvard: "Replace #4 with Axel"). `content/world/road-trip.yaml` became `axel.yaml` (the old premise is in git history); the Axel thread moved there from side.yaml; L001–L005 are re-tagged `arc: axel`; the curriculum's road-trip runs (from L054) are labelled axel. *Supersedes* the 2026-12-05 entry "(4) someone on a road trip through Italy".
- **Story #6: Jacob** (Edvard): 34, Italian-American, exploring his roots on a motorbike; two months in Italy, little Italian; visits relatives; his zio lives in Verona. L006 = Jacob at a bar in a small village in Emilia-Romagna ("un latte, per favore" → milk). L007 = he crosses paths with Axel in Verona.
- **Core lessons first:** slots L006–L007 (fillers) were swapped with L008–L009 (core 6–7), following Edvard's rule that fillers are written later. How six stories share the remaining slots is not decided.
- **un/una/uno/un' count as known words** (Edvard: "Una and uno is easy for swedes"): w-un is in checker-config knownGrammarWords, like w-e. g-indef-article stays the L006 grammar point, kept short.
- (2026-12-07, L006 review) **Lessons learned:** (1) an exercise answer must have been shown in the story first (e05's *un po' di latte* was not; 3 reviewers). (2) A gap distractor can be a correct answer with another meaning ("È di Lei" = it's yours): check each wrong option as a sentence. (3) "Kaffe med mycket mjölk" is a caffellatte, not a cappuccino: Swedish café words do not map onto Italian bar words. (4) "Il mio nonno" is correct; the no-article rule for family words is a tendency, not a rule, with nonno, nonna, mamma, papà. (5) Check where each story's characters are on the map before a cross-reference line (Axel is east of Verona, not on Jacob's road).
- (2026-12-07, L006 §5) **Edvard on side words:** words that look like English (motocicletta, stadio, visitare, zucchero) are not heavy for Swedes; he keeps them even above the side-word aim. A character can know a word because it resembles English ("Visito mio zio": Jacob happens to know *visito*). Jacob's family in Italy is on his father's side.

## Learner test and app platform (Edvard, 2026-12-06/07, second session)
- **The 2-week daily-use test is replaced** (Edvard, 2026-12-07: "No need to have an actual multiday phase for testing. I want to test all lessons 1–6 at once"). It is now a one-sitting usability test of L001–L006: layout, flow, minutes per lesson, where he stops, lookups. It no longer measures return days or retention. Supersedes the 2026-12-05 "5 lessons, 2 weeks" decision, D1's option A and the v1-scope checkpoint wording.
- **Test choices:** a learner view of the content (B), not the review pages (they show every answer and have no audio) and not an app slice. Edvard tests alone and plays several users. No publishing. No microphone (plain http). A log in the page with a "Kopiera" button. Phone route: home Wi-Fi ("Error 404: WiFi not found…"), pending his OK on a work laptop.
- **Platform:** stay a PWA (decided 2026-12-05, re-confirmed). Phone width only, also on desktop (a centred column). Store apps (Google Play via a Trusted Web Activity, iOS via a wrapper) are decided only at a public launch. Reasons: no store accounts or reviews now; the PWA can be wrapped later. Stores matter for being found and for iPhone limits; web payments are cheaper (EU App Store from 2026-10-01: 26% IAP, 15% link-out).
- **Content alignment with the app, deferred by Edvard:** exercises have no grammar tag (0 of 34 in L001–L004; architecture §5 needs one for repeats); no spare sentences per grammar point; wrong options all `approved: false`. The app can infer the grammar point from the lesson's single `grammar:` entry in most cases; tags can be added later and replayed over the log.
- **Learner view, how it works:** content is compiled to `build/learner/content.json` (YAML → JSON, as the app will), and a static page reads it. Glosses come from the same word index as the checker; elided words are split before multiword matching (Che cos'è). Typed answers follow architecture §5 in `tools/learner-test/answer.mjs`, with the typo guard per word: never when the typo is another real form (ho/ha), and never on words under 4 letters. Only doubled consonants count as a "double" error.
- **Work laptop facts (checked 2026-12-07):** this PC runs Windows 11 Enterprise with a company VPN adapter ("SKAB VPN - Win11"). Windows files the home Wi-Fi as a Public network. The Wi-Fi server refuses VPN addresses. Lesson learned: check a work machine's adapters before serving anything on a network.
- (2026-12-07) **Lei vs voi, researched at Edvard's request (primary and academic sources, not course syllabi):** standard Italian uses *Lei*. Crusca, Belardinelli 2008: in standard written and official language "la scelta oggi possibile sembra essere solo quella tra il tu e il lei", and singular *voi* is "sempre più relegato ad usi marcati". Crusca, Serianni 2004: *voi* is limited "regionalmente (Italia meridionale)", "come registro (familiare)", "generazionalmente (è in forte declino presso i giovani)". It is not wrong ("Nessun obbligo … di abbandonare il voi"). Molinelli 2018: unmarked in southern and central varieties, and less deferential than *Lei* where both exist. Interregional restaurant study (Benjamins/ACIS): very common in Campania and Calabria, old-fashioned or bureaucratic elsewhere. Grammar: *Lei* reuses the 3rd singular already taught (è L002, ha L004); formal *voi* needs the plural forms, which come later. Recommendation given: keep *Lei*; teach southern *voi* as recognition later (the Sicily arc). Edvard's decision pending.
- (2026-12-07) **L002 edits by Edvard:** his headings and texts on the three grammar boxes; a new pronunciation note `p-e-open-closed` for chapter 2; a shorter strike note; the -o/-a special and exercise e02 removed ("too much at once"). Details in the L002 work-file log.
- (2026-12-07) **Edvard wants his Italian corrected,** accents included ("I am often using the accent wrong. It is good that you correct me"). Check his Italian, e.g. perchè → perché.
- (2026-12-07) **Italian e for Swedes (Edvard + fact-check):** Swedish long e (le, Emil, se) is too close. Italian closed e lies between Swedish le and lä; open è is near lä. In Central Swedish, short e = short ä ([ɛ]), so short-e anchors (snett, eld, bredda) give the open sound. Avoid ä before r as an anchor (bära = [æ]). The L002 chapter-2 box keeps Edvard's own wording; the open points are in its `check` field.
- (2026-12-07) **Main menu idea (Edvard):** Dagens lektion, Arkiv, Ordlista, Uttal, Grammatik. Outline only, in todo.md long term; not v1.
- (2026-12-07) **Decided by Edvard: Lei only.** The course teaches *Lei* as the polite form and never mentions singular *voi*. This supersedes Claude's recommendation above (a southern *voi* note in the Sicily arc).

- **D1′ decided by Edvard (2026-12-08): B.** Lesson writing continues (L008 onwards) while he tests L003–L007 in the learner view; what the test shows (minutes per lesson, where he stops) is applied from the next lesson after the results. Risk accepted: if L004–L007 prove too long, lessons written meanwhile may need trimming.
- (2026-12-07, L007) **Edvard's decisions:** L008 is a core lesson (the meeting of Jacob and Axel), L007 the road to Verona (curriculum option A: the old L008 filler dropped, 71 core + 29 filler). *Vorrei* is taught as a chunk in L007. A brief *mio/mia/tuo/tua* (g-poss-intro) in L007, with *la mia* only "in a subtle way" (one story line, rule under "Läs mer"); the full point stays in L039/L041. Numbers 1–12 and *cento* in L008 ("1-12 is enough"). Panino counts as known ("panini is known").
- (2026-12-07, L007 review) **Lessons learned:** (1) Before calling a word "not taught", search the notes and grammar files too, not only the word lists (*come?* was in L003's note n-cosa-come, and a new note contradicted it). (2) Read each scene for plain logic: a thirsty character giving away his water was caught by 4 of 7 reviewers. (3) Keep exercise patterns identical to the story's (*più di*), or the exercise seems to contradict the lesson. (4) Grade only what is wrong: e09 graded a correct answer as an error. (5) A new character's register must match earlier lessons (Axel said *Lei* to the hiker in L005; L007 needed a line for the switch to *tu*).
- (2026-12-07) **Working alongside another session:** when another session has uncommitted edits in a shared file (dictionary, desserts, memory), commit only my own edits: apply them to both the working file and HEAD's copy, and stage HEAD's copy with `git hash-object -w` + `git update-index --cacheinfo`. The other session's edits stay uncommitted in the working file. Verify with `git diff --cached` (mine) and `git diff` (theirs, unchanged).
- **D2 decided by Edvard (2026-12-08):** no native check now; do it at about lesson 20 (L001–L020 in one batch, ~800 rows if the ~40 rows per lesson estimate holds). Open: whether the friends' test happens before L020, and the sheet language (Swedish or English).
- **[SUPERSEDED the same day: Claude misread the answer; the 7 reviewers stay, see the next entry]** **D3 (misread) (2026-12-08):** reviewers per lesson = Edvard (step 6) + the Italian-teacher agent (step 3); other agents only when he asks. Supersedes the 7 reviewers of 2026-12-06 (used L001–L007). Reason (his): light testing now, thorough test at L020; agents already help create the lessons; he is meticulous at step 6. Claude kept the teacher because nothing else checks the Italian before L020.
- **D3 decided by Edvard (2026-12-08): keep the 7 reviewers per lesson.** "The lesson creation is really good at the moment, so don't strip it down." What is stripped down is the *testing* of the L001–L007 block: his light one-sitting test now, a thorough test at L020 (with the native check, D2).
- **D4 decided by Edvard (2026-12-08): no arc outlines.** "It is better if creativity decides which story comes next." Arcs are creativity- and content-driven. For each new lesson, step 1 gives him three inputs to synthesise from: (1) a grammar suggestion, (2) the owed words, (3) new-word candidates = the top remaining words of the frequency list. Roger starts somewhere in L011–L014.
- **Numbering (Edvard, 2026-12-08):** main lessons L001–L070, extra/filler lessons E001–E030 ("to reduce confusion"). Not applied yet: open questions on 71 vs 70 core slots and where E lessons sit in the learner's order.
- **Note style (Edvard, 2026-12-08, on L003):** grammar and info texts must not read like AI ("själlöst och oengagerat"). Wanted: pedagogical, engaging, relatable for a Swede, with comparisons to other languages (German, English, Norwegian, Spanish, Greek), a little humour, and a practical tip at the end. His model text is the base of n-non-before-verb. Longer is fine. A heavy grammar point can be split into `parts` (part n shown after chapter n). Do not show the same note twice in a row.
- **Numbering, detail (Edvard, 2026-12-08):** E lessons keep their place in the order (like ordinary lessons), but are only available once the learner has passed the main lesson before them, for repetition. In E lessons all words are familiar: repetition only. Not applied yet; to confirm: L008 is core (Jacob meets Axel), so L001–L008 keep their numbers, today's L009/L010 become E001/E002, and today's L011 (Roger) becomes L009.
- (2026-12-08, L008) **Edvard's decisions:** *mi piace / ti piace?* out of L008 ("krystat"; fewer new concepts), place open. Numbers 2–8 only ("due … otto"). The hiker is **Julian** (German, Livigno); Jacob is **Giacomo** in Italian (Lucia's line). At the till, model Italian, not learner slips (q1 A: a slip in a story line teaches the slip). The plural article *i* may appear before its grammar point: "Plural is not a hard grammar, let it slide" (stored as a form of w-il).
- (2026-12-08, L008) **Lesson learned:** I ran L008's step 3 with the teacher only, from a misread D3; Edvard's answer was B, keep 7 (proposals/procedure-decisions-2026-12-08.md). Before acting on a procedure decision, read the `Svar:` line in the decisions file, not my own summary of it.
- (2026-12-08, L008) **Real-data tests break when the content changes:** the linkLine test used *nove*, which left the dictionary when Edvard cut the numbers to 2–8. Run `npm test` after every dictionary change.
- **Renumbering (Edvard, 2026-12-08), supersedes the "L001–L070 + E001–E030" entry above:** a lesson's number is its place in the course. Core = L, filler/extra = E, sharing one number line (E004, E007 … E061 every 3rd, E065 … E097 every 4th; slot 100 core): 71 core + 29 fillers. Old → new for written lessons: L004→L005, L005→L006, L006→L008, L007→L009, L008→L011. **Entries in this file before 2026-12-08 use the old numbers.** Mapping: docs/renumbering-2026-12-08.md. The checker block 2 now ends at L011 and light speaking at L006, so written lessons are checked as before. The checker blocks a slot whose prefix does not match its kind or whose numbers have gaps. The lesson-loop picks the next **core** slot; fillers only when Edvard asks. Edvard on size: ~70 × 10 words + fillers ≈ 700 drilled words ("solid"); exact: 71 core × ≤ 10 (8 in L1–3) + 29 fillers × ≤ 3.
- **Narration (Edvard, 2026-12-09):** Swedish narration up to **L030** (was L1–10/11): "we need a wider vocab before narrating everything in italian". Checker block 3 (L012–L030) now has swedishNarration: true; the skill, template and docs/curriculum.md say L031.
- **Tap-word bar wish (Edvard, 2026-12-09):** meaning + audio of exactly the tapped words, a grammar line, a "Visa verbträdet" button for verbs (six persons), and an optional custom note. Spec in todo.md. Correction given to Edvard: vorrei's third person is *vorrebbe* (vorrà is the future), and the six persons are io, tu, lui/lei/Lei, noi, voi, loro.
- **Gamification (Edvard, 2026-12-09):** streak flame, hearts, coins named "lire" and an account "later probably", in the long-term plan. This reverses the v1-scope "Never" list and the panel's consensus; not yet settled whether they leave "Never".
- **Zmaj (2026-12-09):** no independent reviews exist (closed Google Play test since 2026-09-23; 3 GitHub stars). Edvard: the maintainer built it mainly for his wife, not for external users. The README now says an account is mandatory since v109 (our 05-12 digest said "offered after the first lesson").
- (2026-12-09, L011) **Desserts keep to confirmed facts** (Edvard, on Soldi: "let's keep ourselves to the confirmed"). Lyric quotes are checked word for word against a published lyric (sorrisi.com showed that his remembered line had an extra *soldi*). Interpretations are attributed ("Mahmood har berättat att…"), not stated as fact.
- (2026-12-09) **Renumbering (Edvard's commit 83f9543 "renumbering_1_11"):** lessons are named by their place in the course; fillers are E. Old L008 "Cento euro" = L011; map in docs/renumbering-2026-12-08.md. Older memory entries keep the old numbers.
- **Gamification settled (Edvard, 2026-12-09, supersedes the "not yet settled" line above):** streak flame, hearts and lire moved from "Never" to "Later, gated" in docs/v1-scope.md. The gate: Edvard makes an explicit choice about noise and gamification first. Points, mascots, leaderboards, guilt messages and backlog walls stay "Never". An account system will be built ("of course"). Irregular verbs must be stored in the app for the tap bar (Edvard agrees).
- **Feature decisions (Edvard, 2026-12-09):** DROPPED: word-by-word read-along, paid pre-recorded voices, AI re-check, importing your own texts, the dialect rule. LONG-TERM: arcade word games ("Word games" menu item), placement and skip-ahead tests. LATER: frequency coverage. DECIDED: a **Word dojo** inside "Your words": Anki-style FSRS review of due words, pure Anki layout, toggleable backlog counter, with **"I already know this" as a fifth button there only** (not in lessons). Main menu: Lessons, Your words (+ dojo), Word games, maybe more. Use **impara-italiano's verb tables** (reverses "never shipped"; licence to check: code MIT, content CC BY-SA). **Colour plus text** always (✓/✗ added to the learner view's options).
- **Correction (2026-12-09):** "Marko" in the repo reviews is eBay's web framework, not a person.
- (2026-12-09, L012) **A web of people across the stories (Edvard):** "it would be super nice if we could create just a couple of connections between all the stories, so named people that are moving in one way or another is a great prospect for creating a nice web of people. And yes, some quirks are always good, like Axel with his german attire and nonna with her suitcase." First links: Luca (L001, Teresa's grandson, greets Axel at Vicenza) is Alice's Luca in L012; Teresa (86) is his nonna in Trento, always with a big suitcase, goes in montagna. When drafting, look for one such link per arc, without forcing it.
- (2026-12-09, L012) **Alice (students arc, Trento):** Edvard's new character; 24, Swedish, Linköping, exchange semester in Trento; later lessons: acquaintance, then feelings, love, moving in together. Her group: Luca (Trento), Marta (Napoli, sees the spark first), Felix (German). The next Alice story will probably have the four again.
- (2026-12-09, L012) **Side words vs the L012–L030 block:** the 2% side-word limit means about 2 side tokens per 100 words. Edvard's own side words (studiare, all'estero, ottantasei) put L012 at 2.7%; kept by his decision. Promoting a useful side word to a new word (montagna) is the clean fix when the budget allows.
- **Ordlista, dojo, menu (Edvard, 2026-12-09):** "Don't use impara" (its verb tables included; supersedes the earlier "use impara's verb tables" line). The Word dojo is **in v1**, for recognition only; "I already know this" removes the word from the dojo and tags it **känt**. Words: **känt** = recognition mastered, **bemästrat** = production mastered too. Ordlista has two sections, **Kända ord** (recognition levels) and **Bemästrade ord** (production levels); this replaces the 05-12 single list where "known" meant production ●. Production dojo: v2. Main menu merged: Lektioner (Today + later Arkiv), Ordlista (Kända, Bemästrade, dojo), Ordspel (long term), Grammatik (later, incl. a grammar dojo for articles and verb tense), Uttal (later); Inställningar as a gear. Exercise types: multi-gap and matching later, translation one-way, true/false dropped.
- (2026-12-09) **Story plan after L012 (Edvard):** "I want L014 and L015 and L017 to be about the Students. My plan overwrites the previous plan for the story arc, but the grammar may stay in place. So next three lessons are about students, thereafter not decided yet." L014: build-up (Luca loves sheep, Gotland's flag); L017: Gotland, the last trip before the summer break; L015: open. Arc tags after L017 in content/curriculum.yaml are the old plan, kept for reference only. Supersedes "Roger starts somewhere in L011–L014" (D4 entry). He first asked Claude to drop its own arc proposal: do not propose arc plans; ask which lessons he means.
- **Rule (Edvard, 2026-12-09):** a word's production level is capped at its recognition level. He confirmed the känt/bemästrat definitions and the merged main menu.
- **FSRS status (2026-12-09):** not implemented anywhere yet; the learner test view has no scheduling and no memory between lessons (each lesson stands alone; a wrong answer or "Igen" comes back once later in the same part, MAX_ATTEMPTS = 2). ts-fsrs 6.0.1 installed only in .scratch/fsrs-sim for simulations.
- **Same-day answers (Edvard, 2026-12-09):** every answer in a session is fed to FSRS with ts-fsrs defaults, no override. Igen-igen-lätt gives a high difficulty (8.39) but a 4-day interval; Edvard finds that reasonable.

- **New-word cap 15 (Edvard, 2026-12-09, L014):** "New words are allowed to be 15 maximum, and they are all repeated in the anki interface of the lesson. This leaves less room for repetitions, I know, but a user who does a bit of dojo will resolve that issue anyway. It is ok. Raise allowed max to 15." The checker blocks above 15 (commit 4c18b94); the blocks' newMax 10 stays as a warn. Supersedes "at most 10 new drilled words" (2026-12-06).
- **Word classes per Edvard (L014):** "Guarda is a side word, but guardare is a new word. Bandiera is a side word." The checker matches by spelling, so the imperative *guarda!* still counts as *guardare* (q6: a line-level marker is on the to-do list).
- **Students web (Edvard, L014, 2026-12-09):** Luca's sheep belong to his **farfar** (50 sheep and a dog in the mountains above Trento), not to Teresa's husband. **Teresa does not come to Gotland**: "I get the running joke, but no. She stays home." Luca's **big sister** gets engaged in May of his Erasmus year (nonna sends a photo of the ring); the wedding Teresa travels to in L001 (the summer before) cannot be hers.
- **Lesson learned (L014, 2026-12-09):** Edvard edits the work file while the reviewers run. Check the file's save time and git diff before every write; merge only after he has stopped (he answered in the chat), and save a copy first.
- **Build go-ahead (Edvard, 2026-12-10):** start building v1 now, no waiting for a lesson count. Dojo and lessons integrated and ready to try in v1 (a deliberate scope addition). "känt" = recognition stability ≥ 21 days. "Undo known" in the word detail screen: yes. The dojo is called **"dojo"** in the UI. Tap-bar verb tree: only the tapped tense, plus the root verb (infinitive: vedere, andare…). Claude picks hosting if needed. Build order: setup, content build, storage, engine, answer checking (works well, keep), screens (Ordlista confirmed; Lektioner: build the system; Edvard and the Lesson Builder session write all content; Inställningar a good start). POSTPONED: speech recognition (§8), design/accessibility extras (§9). Cost rule: if the real app costs over 200 kr or 5+ extra hours of Edvard's time, choose an easier option that can still be moved into an app later. Content: Claude does nothing there for now.
