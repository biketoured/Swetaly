# To-do list

> Lesson ids in this file use the **2026-12-08 numbering** (core L, fillers E; e.g. old L004 = L005, old L008 = L011). Mapping: docs/renumbering-2026-12-08.md.

Format: `- [ ] (date added) task — context`. When finished: `- [x] (date added, done date) …`

---

# IMMINENT (short term)
- [ ] (2026-12-11) **Grammar dojo: after the build** (merged into main 2026-12-11). Edvard: example sentences in content/words/verb-examples.yaml (native check: "cantare sempre"?). Claude later: `covers:` on new grammar points; first E lesson = first real test of grammar there.
- [x] (2026-12-11, done 2026-12-11: branch site with the no-reply author, Edvard chose swetaly-app) **If the test site must be a public repo (swetaly-app):** its commits carry Edvard's private email. Before that push, set GitHub's noreply address on the gh-pages commits, with his OK.
- [x] (done 2026-12-11, branch grammar-dojo) (2026-12-10) **Grammar tags + grammar dojo, one plan** (Edvard: E1 "keep it in the short term plan"; E2 "good input"): proposals/grammar-dojo-plan-2026-12-10.md (deleted 2026-12-12; docs/grammar-dojo.md describes what was built). Edvard 2026-12-11: plan "looks thorough"; mistakes return in the dojo and E lessons, a few in regular lessons; six example sentences per verb and tense. Not started.
- [ ] (2026-12-11) **Scroll-down lesson instead of click-through** (Edvard, from Saga Baldoria), with answered questions left marked green/red/yellow. Not designed: his mockup on 12–13 Dec first. Scrolling up to peek is fine (Edvard 2026-12-11: "counts as a repetition kind of. Freedom of cheating").
- [ ] (2026-12-11) **Tap the Swedish narration to see it in Italian** (Edvard, from D4): for curious minds. Short term. Needs an Italian text per narration line (native check).
- [ ] (2026-12-11) **L015 letter as an image of a handwritten letter** (Edvard, D5: yes). Also needs: real text behind a "Vanlig text" button, with audio (dyslexia, screen readers). Own handwriting = no licence question.
- [x] (2026-12-11, done 2026-12-11) **Fixes before the test weekend:** A2, A3, A4, C1, C2 merged into main (852ac43).
- [x] (2026-12-11, done 2026-12-11: Edvard "let us do the last things before trying the app tonight") **Update the test site**: gh-pages f6d30ec (content 2026-12-11 22:06, main 5bbf2d1, L001–L015), committed locally, 1 ahead of origin/gh-pages. Edvard pushes: `git -C C:/Ego/Hippolangus/.web push origin gh-pages`. Privacy scan clean.
- [ ] (2026-12-11) **The *di/a/in* rule in L012 doesn't explain two uses the dojo now asks about:** *di* = Swedish -s (*la bandiera di Gotland*) and *per* (*per un anno*). Suggest adding them to g-prep-di-a-in (Edvard + native check).
- [ ] (2026-12-11) **P1: six drawings for place prepositions** (Edvard: yes). NOT tied to the sheep lesson: prepositions aren't taught there, so the drawings may use another noun, from the lesson that teaches *su, sotto, dentro, dietro, davanti a, accanto a*. Edvard draws.
- [ ] (2026-12-11) **P3: connecting words** (Edvard: yes): at least one *ma, poi* or *però* in every new lesson; order in proposals/pedagogics-2026-12-11.md. For the lesson loop.
- [ ] (2026-12-11) **Save a word (F2, Edvard: yes):** tap a word in a story, put it in the dojo; also for side words.
- [x] (2026-12-11, done 2026-12-11) **Soldi lyrics** removed from the test-site commit and from content/desserts/fun-facts.yaml (Edvard: yes).
- [ ] (2026-12-10) **Three-line switch (E5; Tá Falado's TL/CL/UL, Edvard: "really really want that")** at the top right of the lesson, on/off any time. CL = word-for-word Swedish, UL = Swedish (Edvard, 2026-12-11). Edvard draws a mockup on 12–13 Dec; points to consider are in §8 of the direction review.
- [ ] (2026-12-09) **Tap-word bar: five parts** (Edvard). When a learner taps an underlined word or phrase, the bottom bar shows: (1) the meaning of exactly the tapped word(s) (vorrei → "jag skulle vilja (ha)"); (2) audio of exactly those word(s); (3) a short grammar line (vorrei = villkorsformen, konditionalis, av volere/voglio); (4) for a verb, a **"Visa verbträdet"** button: the six persons of that verb in the tense of the tapped form (io vorrei, tu vorresti, lui/lei/Lei vorrebbe, noi vorremmo, voi vorreste, loro vorrebbero); (5) an optional custom note Edvard writes. Needs: per-form data in the dictionary (lemma, tense/mood, person) and stored verb tables per verb and tense, written by hand/AI and native-checked, never generated (irregular verbs). Open: only the tapped tense, or present + tapped tense? Today the learner view shows (1) and (2) only.

## Decisions needed (Edvard)
- [ ] (2026-12-10) **Answer the rest of the direction review:** B1–B4, D1–D4, D6, F1, F3, in proposals/direction-review-2026-12-10.md. Edvard answers "at a later time".
- [x] (done 2026-12-11: L014 now "Slutet av maj", q2) (2026-12-10) **L015 date clash:** L014 is mid-May + "tra due settimane" = about 30 May for Gotland, but the Festa della Repubblica dinner is 2 June and the trip is L017. Edvard decides.
- [ ] (2026-12-08; LATER, not now) **Per-note buttons** (Edvard): under each grammar/info note: "Jag förstår redan" (never shown again), "Det här är nyttigt" (shown again at the next occurrence), "Jag kommer att glömma det" (no cooldown). Edvard: implement later, it risks path dependency and complexity now. Needs: note ids stable across lessons (they are), a per-note state in the event log.
- [ ] (2026-12-08) **Rewrite grammar and info notes in Edvard's style** (L003 done 2026-12-08 as the model): more pedagogical, relatable for Swedes, comparisons with other languages, a title per note. Ask Edvard whether to do L001, L002, L005–L009 the same way.
- [x] (2026-12-08, done 2026-12-08) **Renumber lessons** (Edvard): number = place in the course; core L, fillers E (E004, E007 … E097); original pattern, slot 100 core. Mapping and what was (not) changed: docs/renumbering-2026-12-08.md.
- [ ] (2026-12-08) **Step 1 gives three inputs** (Edvard, D4): grammar suggestion, owed words, new-word candidates from the frequency list (top remaining). Open: the frequency source; the derived lists are in .scratch/wordlists/ (not committed, licences), so it must be made reproducible for a colleague.
- [ ] (2026-12-08) **Native check at about lesson 20** (Edvard, D2: "At lesson 20 it can be a good idea"; said before the renumbering, so read it as "around L020–L021"). Claude builds the check sheet from the YAML (lines with speaker, exercise keys, usage claims, ≤ 3 "what would you say?" questions); ~40 rows per lesson estimated. Before it: ask Edvard the sheet language (sv/en). If the friends' test comes before L021, ask whether to check the tested lessons first.
- [x] (2026-12-05, done 2026-12-05) "I don't know": no FSRS penalty, due again within 1–3 days.
- [x] (2026-12-05, done 2026-12-05) Lesson length: about 8 minutes, with an ET per activity.
- [x] (2026-12-05, done 2026-12-05) GitHub connection: repo `biketoured/Swetaly`.
- [x] (2026-12-05, done 2026-12-05) Two FSRS memories per word (recognise + produce).
- [x] (2026-12-05, done 2026-12-05) "Your words" list in v1: red→green by strength, blue for unseen/new, plus a text label for colour-blind users.
- [x] (2026-12-05, done 2026-12-05) Panel expanded to 21 members, saved as `.claude/agents/*.md` with charter `panel/charter.md`. Check in a new session that the agents appear (they may only load at session start).
- [ ] (2026-12-05) **Next task for the full panel**, with all 21 members per Edvard. Waiting for Edvard to name it.
- [ ] (2026-12-05) **Push to GitHub is blocked by Claude Code's safety check** (2 attempts). Edvard should run `git push` himself or allow it in the permission settings. Local commits are ahead of origin.
- [x] (2026-12-05, done 2026-12-05) Explanations follow the UL (the UL + TL model).
- [ ] (2026-12-05) **What English-UL users get instead of the Swedish contrastive notes.** With UL = English, the Swedish-specific notes (fönster/finestra) don't apply. Options: English–Italian contrasts, notes shown only when UL = sv, or English UL as a secondary "lite" version. Also: is the UL switch a v1 must, given it doubles the translation work?
- [x] (2026-12-05, done 2026-12-05) **Panel round on 5 repos** (impara-italiano, Anki-Android, hsknest, zmaj, marko). All 21 answered.
- [x] (2026-12-05, done 2026-12-05) **Round-2 decisions Q6–Q16** recorded in docs/architecture.md and project-overview.md (Q6 sv-only content, en empty with fallback; Q7 one scheduler; Q8 keep neutral; Q9 keep self-rating for vocabulary; Q11 flag colour picked by Claude; Q12 same-pattern trios only; Q13 lesson "dessert"; Q14 later; Q15 Edvard on his own; Q16 yes).
- [x] (2026-12-05, done 2026-12-05) **Round-2 G1–G21 all approved** (G18 adjusted: no dialogue, ends with dessert). Recorded in docs/architecture.md §3.
- [x] (2026-12-05, done 2026-12-05) **"Your words" design (Q10, W1–W5)** approved; in docs/architecture.md §4 and §6.
- [x] (2026-12-05, done 2026-12-05) **Repo structure** approved: `docs/repo-structure.md` (Bulletproof React adapted; content/ for Edvard, src/core pure engine). Folders are created as they are needed.
- [x] (2026-12-05, done 2026-12-05) **v1 list and "not" list** drafted: `docs/v1-scope.md`. Edvard to read; go/stop criteria (N3) still his to set.
- [x] (2026-12-05, done 2026-12-05) **Lesson 1 review:** Claude's L001 archived as an example with the panel fixes applied; Edvard will write the real stories.
- [ ] (2026-12-05) **Palette roles and `--text-muted`.** `#242320` is nearly the same as `--text` (contrast 15.1 vs 16.7). The commented-out `#7A7260` (4.58) is a real muted. Confirm the role mapping in docs/architecture.md §9a.
- [ ] (2026-12-05) **Repo name vs app name.** The GitHub repo is called "Swetaly" and the project folder "Hippolangus". Is Swetaly the new app name?
- [ ] (2026-12-05) **ET table.** Draft expected times per activity type (e.g. multiple choice ≈ 10 s, typed translation ≈ 20 s, story chapter ≈ 60–120 s). Calibrate later against the response times in the event log.
- [x] (2026-12-05, done 2026-12-05) HANDOFF.md questions answered; architecture moved to docs/architecture.md; HANDOFF marked superseded.
- [ ] (2026-12-05) **Remaining panel items.** Sections 3–5 of `proposals/panel-final-for-approval.md`: contested items, new items N1–N9, business. The five convergence points are already approved.
- [x] (2026-12-05, done 2026-12-05) Native-speaker check: Edvard knows a handful of Italian speakers. Add `checked_by` to the content files.
- [x] (2026-12-05, done 2026-12-05) PWA decided; Node.js LTS installed.
- [ ] (2026-12-05) **Verb-trio adaptation rules.** Edvard will specify how the exercise scales with level.
- [ ] (2026-12-05) **v1 success and kill criteria (panel N3).** Example: used 5+ days a week for 6 weeks, lesson 15 reached unprompted. Edvard sets the numbers.
- [x] (2026-12-05, done 2026-12-05) A2 wording, A1 word list ≈500, mastery rule → replaced by the FSRS-based "known".
- [x] (2026-12-05, done 2026-12-05) Panel convergence points 1–5 approved.

## Input needed from Edvard
- [x] (2026-12-05, done 2026-12-05) **Known-words idea dropped** by Edvard after the panel: all words kept in A1. Per-lesson `known_words` (same spelling as Swedish) replaces it.
- [x] (2026-12-05, superseded 2026-12-06 by the lesson loop) **Edvard writes the first story** in `content/drafts/` from `content/templates/lesson-builder.md` (example: `content/archive/L001-example/L001-lesson-builder.md`). Claude then builds the YAML lesson around it.
- [ ] (2026-12-05) **impara-italiano benchmark (Q15):** Edvard tries it on his own (English interface) and brings his insights to the project.
- [ ] (2026-12-05) Screenshots of a Frantastique story lesson, if he has access.
- [ ] (2026-12-05) First batch of cultural excerpts and quotes he likes, with sources.

## Content test, before code (panel F1)
- [ ] (2026-12-05) Write 5 lessons as plain text (story chapter, words, a verb trio, a peculiarity, a Swedish-Italian contrast), and time how long each takes to draft and edit (panel N4).
- [ ] (2026-12-05) Edvard uses them daily for 2 weeks and notes which days he opened them unprompted and which parts he skipped.
- [x] (2026-12-06, done 2026-12-07) **Readiness for the 5-lesson phone test:** `proposals/phone-test-readiness-2026-12-06.md`. Decided: learner view (B), Edvard alone, home Wi-Fi, no mic, in-page log, one sitting for L001–L008. Built: `tools/learner-test/` (README there).
- [x] (2026-12-07, dropped 2026-12-12) **Edvard: run the learner test.** The learner view was deleted; the app on the test site replaced it.
- [x] (2026-12-07, dropped 2026-12-12) **Local web server on the work laptop:** not needed; the phone test runs on GitHub Pages.
- [x] (2026-12-07, dropped 2026-12-12) **Analyse the learner-test results:** replaced by analysing Edvard's app backup (see the 2026-12-12 feedback section).
- [ ] (2026-12-08) **Results analyser script, before the test goes to friends** (Edvard: not worth it for his own test, worthwhile for friends). It turns a pasted log into minutes per lesson (background time left out), stop points, lookups, wrong/overruled items and comments, with tests. Friends would also need a route other than USB: a host, which needs Edvard's OK.
- [x] (2026-12-07, done 2026-12-08) **Switch `scripts/build-pages.mjs` to `scripts/lib/roles.mjs`.** One list now; the review pages were verified identical before and after (diff, timestamps aside).
- [x] (2026-12-07, done 2026-12-08) **Update long memory and `docs/v1-scope.md` "Go / stop"** for the one-sitting usability test.

## Build tasks (after the decisions above)
- [x] (2026-12-05, done 2026-12-05) Install Node.js LTS (v26.14.0).
- [ ] (2026-12-05) Set up the git repository and push it to a private GitHub repo. The local repo was initialised 2026-12-05; the GitHub connection is pending.
- [x] (2026-12-05, done 2026-12-06) Phone test page `tools/speech-test/` built and run twice on Edvard's OnePlus 12. Results in long memory ("Phone test results"). Open follow-ups: retest persistent storage after the PWA is installed; test speech recognition with a beginner's accent.
- [ ] (2026-12-05) Hosting and updates (panel N6): HTTPS is needed for the mic. USB port forwarding or a free static host (publishing needs Edvard's OK). New content versions must not break progress.
- [x] (2026-12-05, done 2026-12-06) Content file format with permanent IDs (A2), the validation script (`npm run check:content`) and a preview (`npm run pages`).
- [ ] (2026-12-05) Local event log as the master record (A1), persistent storage, and export/import (A3).
- [ ] (2026-12-05) FSRS library (e.g. ts-fsrs; check license and maintenance), plus a fake clock and simulated learner (A6).
- [x] (2026-12-05, done 2026-12-06) Find an A1 Italian word list: `proposals/word-lists.md` (Kelly weak, De Mauro best, both internal only; legal check open below).
- [x] (2026-12-05, done 2026-12-06) Draft the list of A1 grammar concepts: 49 points in `content/curriculum.yaml`.
- [ ] (2026-12-05) Prototype: a 5-lesson vertical slice end to end (F2), with a checkpoint at lesson 15.
- [ ] (2026-12-09) **Lesson mix and "igen" weighting (Edvard's requirement; engine not built yet).** Each lesson = all new words + 3–5 old words that FSRS says are due + a repeat of every word answered "igen" in the lesson (new and old). And: "igen, igen, lätt" must count as clearly worse than one "svårt". Simulation with ts-fsrs 6.0.1 defaults (.scratch/fsrs-sim/sim.mjs) showed that if every same-day answer is fed to FSRS, the last "lätt" sets the next due date: igen-igen-lätt → due in 4 days, one svårt → 2 days, although the memory estimate is far weaker (stability 0.07 vs 1.29 days; difficulty 8.39 vs 5.11). Options put to Edvard: (A) only the day's first answer counts (Anki's way): igen-igen-lätt = igen, due tomorrow; (B) feed every answer, but any "igen" in the session caps the next due date at tomorrow (Claude's recommendation). **DECIDED 2026-12-09 (Edvard): neither; keep the library default** ("reasonable that igen, igen, lätt has a hard difficulty but is repeated later. All is in order"). Every same-day answer is fed to FSRS. The lesson-mix part of this item is still to build.
- [ ] (2026-12-09) **Word dojo, IN v1** (Edvard), inside Ordlista. An Anki-style review of words due by FSRS, **recognition level only** (it → sv): pure Anki layout, no distractions, a **switchable backlog counter** (panel R4: off by default). **Five buttons:** the four FSRS grades plus **"I already know this"**, which removes the word from the dojo and tags it **känt** (recognition only; logged as its own event so it can be undone). A production dojo comes in **v2**. Design recorded in docs/architecture.md §6 and docs/v1-scope.md. Still open: (a) the scope rule says something goes out of v1 when something comes in: does anything go out, or is this a deliberate addition? (b) the recognition threshold for "känt" (proposal: recognition stability ≥ 21 days, mirroring production); (c) an "undo known" action in Kända ord for words tagged by mistake (proposal: yes, in the word's detail screen); (d) a Swedish name for the dojo in the UI.
- [x] (2026-12-09, closed 2026-12-09) ~~Verb tables from impara-italiano~~ Edvard: "Don't use impara". Our own verb tables are written for the tap bar's "Visa verbträdet" (by hand/AI, native-checked, stored per verb and tense; see the tap-bar item).
- [x] (2026-12-09, done 2026-12-09) **Colour plus text** (Edvard): multiple-choice options in the learner view now get a ✓ / ✗ mark next to the green/red colour (tools/learner-test/app.js, style.css). The typed-answer feedback already had a text label ("Rätt!", "Inte riktigt."). Verified headless: 80 answered options all marked, no JS errors.

---

# LONG TERM
- [x] (2026-12-11, done 2026-12-11) **How do people best learn prepositions, conjunctions and connecting words?** (Edvard; "don't do it now") Research ideas for prepositions, conjunctions, and words like *however, although, meanwhile, in my opinion*. → `proposals/pedagogics-2026-12-11.md`; Edvard: yes to all four (2026-12-11).
- [ ] (2026-12-11) **C7 level adaptation** (Edvard: long-term): above 85% right, gaps are typed; below 70%, multiple choice.
- [ ] (2026-12-10) **Second content language (English).** Postponed by Edvard (2026-12-10): "this app will be niched towards swedes". Facts for when it comes back: the lesson YAML already has `en: ""` beside most Swedish texts; the content build (`scripts/lib/compile.mjs`, `sv()`) keeps only sv. Claude's recommended route: the build writes one file per language (content.sv.json, content.en.json), each text falling back to Swedish; the app loads the file matching the interface language, so no screen changes. The interface texts already exist in sv and en (`app/src/locales/`).
- [ ] (2026-12-09) **Gamification and account** (Edvard): streak flame, hearts, coins called **lire**, and an account system. Updated 2026-12-09: moved from "Never" to **"Later, gated"** in docs/v1-scope.md. **Gate:** Edvard must first make an explicit choice about noise and gamification (how loud and pushy the app may be); do not design or build before that. When that choice comes up, bring the panel arguments: the 05-12 panel rejected Zmaj-style hearts/coins/streaks by consensus (proposals/repo-review-final.md §3); hearts that stop a lesson after mistakes are the most criticised mechanic in this market. Account system: will be built (Edvard); the panel advice is to offer it after the first lesson with "keep going without" (repo review 2), not a sign-up wall.

- [ ] (2026-12-05) **A2 idea (Edvard):** at A2, reduce or remove words the learner should already know or can infer from context. Reference list: `proposals/frequent-words.md`. Panel cautions: never grammar words; understanding ≠ producing.


## Learning-engine layers (tune on logged data first)
- [ ] (2026-12-05) **4-week log check (Q8, Q9):** how often "I don't know" hits already-learned cards, and how self-ratings compare with checked answers for the same words. Also (from the "Your words" panel): how many ●-words have failing grammar items for their forms (e.g. parlare ● while parlo fails); how often the "Your words" list is opened (needs a screen-view event; PM: under once a week → no more investment).
- [ ] (2026-12-05) **Answer strength.** Combine mode, response time (if the data shows it predicts forgetting) and "I don't know". The 10-second penalty is dropped.
- [ ] (2026-12-05) **Chill/Focus weighting.** The switch is logged from v1; the weights come later. Focus must not feel like a stopwatch, and Chill must not feel second-class.
- [ ] (2026-12-05) **Weakness layer** per grammar concept and per skill.
- [ ] (2026-12-05) **The 5–6 level criteria and their thresholds.** Draft in project-overview.md §7. Any "A2" claim should be backed by an opt-in blind mock test (panel D6).
- [ ] (2026-12-05) **Weave old words into new exercises** as light reviews (overview §6.6).

## Product (v2 and later)
- [ ] (2026-12-05) Transparency panel, hidden by default (C7). Grammar reference tables (B14). Opt-in goal-date forecast (D3, without forgetting warnings).
- [ ] (2026-12-05) Placement test (C8), hands-free/audio-only mode (C9), human voice recordings (B15), scripted spoken dialogues (N5).
- [ ] (2026-12-05) One opt-in reminder (D5). Check first whether Chrome on Android can schedule local notifications without a push server.
- [ ] (2026-12-05) Honest motivating elements beyond the progress screen.
- [ ] (2026-12-07) **The learner's main menu (Edvard; outline only, not to be developed yet).** Five entries:
  - **Dagens lektion:** today's session (= the v1 "Today" screen).
  - **Arkiv:** finished lessons to re-read and replay; stories are never locked.
  - **Ordlista:** the learner's words. Probably the same screen as the decided "Dina ord" (architecture §6); to confirm.
  - **Uttal:** pronunciation pages. The first is the vowel text in `content/grammar/pronunciation.yaml` (`p-vowels-sv`, unplaced). The lesson pronunciation boxes (`p-`) can be collected here too.
  - **Grammatik:** the grammar book: all grammar points so far, in course order (like the review pages' grammar.html, learner-facing).
  - **Scope note:** `docs/v1-scope.md` lists Today, the lesson screen, Your words and Settings. Arkiv, Uttal and Grammatik are not in v1. Under the scope rule (Q16), putting them into v1 means pushing something else out. Edvard: long-term plan for now.
  - **MERGED 2026-12-09 (Edvard: "Merge them"), replaces the five entries above:**
    - **Lektioner** (v1): today's lesson at the top (= "Dagens lektion"/Today); below it, finished lessons to re-read (= Arkiv, later).
    - **Ordlista** (v1): Kända ord, Bemästrade ord, and the Word dojo.
    - **Ordspel** (long term): arcade word games.
    - **Grammatik** (later): the grammar book, and later the grammar dojo (articles, verb tense).
    - **Uttal** (later): pronunciation pages.
    - **Inställningar** (v1): a gear icon, not a menu item.
- [ ] (2026-12-07; decided 2026-12-08) **Target-language words in notes and snippets: always bold, plus a style the learner picks in Settings: mid green, blue or italics (Edvard).** Covers info boxes, grammar, specials, pronunciation and desserts. Swedish and English text stays plain.
  - **Keying:** Edvard marks the Italian words by hand once the lessons are finished.
  - **Persona test** (Edvard: yes) with Oskar (dyslexia), Bengt (weak eyesight) and Linnea (beginner): which of the three should be the default?
  - **Blue = a dark royal or navy blue (Edvard, 2026-12-08), not `--sky-deep`.** Sky-deep is 4.46 on paper, under the 4.5 minimum, and it is the colour of the tap-word underline. Measured 2026-12-08 on #FDFAF4 / against text #1A1A18: royal blue dark #2A4B9B 7.82 / 2.14; navy #1F3A6E 10.67 / 1.57; #000080 15.37 / 1.09 (almost black). Claude recommends #2A4B9B, which stays clearly blue next to black text. Edvard picks.
  - **Known risk:** Oskar said in the L005 review that the review page's grey italics are hard to read, and italics are a known difficulty for dyslexic readers. Alternatives to show the panel: bold (semi-bold) only with no italics, or a colour from the palette, e.g. `--green-mid` (5.96 on paper).
  - **How:** the note texts are plain strings today, so the app can't tell which words are Italian. Either mark them in the content (e.g. `*ciao*`, as Edvard already wrote once; a checker rule could then flag unmarked words found in the dictionary), or detect them automatically from the word index. Automatic detection is risky: *no*, *bar*, *e*, *la* also look like Swedish or English. Marking is the safer route, but it touches every note.
- [ ] (2026-12-05) **From repo round 2, §3 "Later" (Edvard, 2026-12-05):**
  - Scripted dialogues where you play a story character (Q14; same as N5).
  - Film or song clips as the lesson "dessert", if rights can be cleared (Q13).
  - ~~Word-by-word read-along highlighting~~ DROPPED 2026-12-09 (Edvard: "unnecessary").
  - ~~Paid pre-recorded audio (e.g. Azure)~~ DROPPED 2026-12-09 (Edvard). Free browser voices remain; never redistribute the free Edge voices.
  - ~~Optional AI re-check of rejected answers~~ DROPPED 2026-12-09 (Edvard: "no need").
  - **Placement and skip-ahead tests** (also C8): LONG-TERM PLAN (Edvard, 2026-12-09).
  - "I already know this": DECIDED 2026-12-09, see the Word dojo item in Build tasks (fifth button, dojo only).
  - Next interval on grade buttons (advanced view). Anki export with typed-answer cards.
  - ~~Import your own texts or a class word list~~ DROPPED 2026-12-09 (Edvard).
  - **Frequency coverage** vs an Italian frequency list (builds on R11): WANTED, LATER (Edvard, 2026-12-09).
  - ~~Content rule: dialect forms get "that's Calabrian…"~~ DROPPED 2026-12-09 (Edvard: "too little payoff for the effort").
- [ ] (2026-12-09) **Arcade word games** (Edvard: "a good idea", long-term plan). A "Word games" item in the main menu. Panel 05-12 (Q5): PM, market and RET called it a side quest; Amira, Bengt and Elias liked it. Principle kept from Q5: games never change the FSRS schedule (they count only as exposure), unless Edvard decides otherwise.
- [ ] (2026-12-09) **Grammar dojo** (Edvard, LONG TERM; 2026-12-10: being merged with the sentence tags, see IMMINENT), under Grammatik: (1) articles, choose *il/lo/la/l'/i/gli/le* for a noun (a known weak spot for Swedes); (2) put a given verb in the right tense for a given sentence.
- [ ] (2026-12-09) **Exercise types from impara's list (Edvard):** multi-gap texts LATER (when lessons are more advanced); matching LATER; translation stays one-way; true/false DROPPED.
- [ ] (2026-12-05) **Maybe: a Frantastique-like feed** with three sections (lesson / speaking with an AI bot / feedback on the lesson). Edvard is undecided. An AI bot means per-user API costs and needs spending caps (N7).

## Business (before any public launch)
- [ ] (2026-12-05) **Pricing anchors (repo round 2, RET):** HSK Nest €10/month; Babbel ≈ €96/year; vendor data: year-one Education payer ≈ $23. Points to pricing well below Babbel.
- [ ] (2026-12-05) Copyright check of the excerpts.
- [ ] (2026-12-05) Market-size check (N9), payment channel and refund policy (N8), spending caps on cloud services (N7).
- [ ] (2026-12-05) Free/paid line (E1), pricing (E2; personas want monthly or 6-month options too), newsletter demand test (E3).
- [ ] (2026-12-05) Paywall, accounts and sync design.
- [ ] (2026-12-05) **Public-release gate (legal, repo round 2):** license inventory checked on every build, THIRD-PARTY-NOTICES + in-app Licences screen, privacy policy and Google Play Data safety form, in-app "delete all data", Swedish terms of sale with 14-day cancellation, accessibility-law check. A lawyer reviews terms of sale and the excerpt list.
- [ ] (2026-12-06; partly decided 2026-12-06: in L1–5 self-rating after a mismatch and no FSRS) **Speaking exercises, two open choices for L6+** (decide when they are built): after a recognition mismatch, may the learner self-rate, or only retry? Do speaking results update FSRS at all? Context: architecture §4 "Speaking with speech recognition".
- [x] (2026-12-06, done 2026-12-06: docs/lesson-workflow.md, /lesson-loop) **Lesson-authoring workflow (Edvard's big request).** Goal: write lessons 1 → 100 one by one, together. Loop per lesson: (1) Claude proposes a simple idea based on difficulty and earlier lessons → (2) Edvard says what he wants → (3) Claude drafts and asks what it can't solve by search/common sense → (4) Edvard answers → (5) refined draft → (6) Edvard's feedback → done. Lessons 1–10: max ~10 new words each, only basic vocabulary (greetings, per favore, mi piace, andare …) plus a few fun side words; more varied stories (e.g. Pizzeria Sorpresa) after the ~50 core words. Review in a one-page scroll layout like the phone test page. Inspiration allowed from the shared repos (impara-italiano, Anki-Android, hsknest, zmaj, marko). Status: Claude asked Edvard 10 setup questions (2026-12-06); build after answers.
- [x] (2026-12-06, done 2026-12-06) Version C put into L00X and L00X archived (commit ca70c5d).
- [x] (2026-12-06, done 2026-12-06) **Edvard: answer step 2 for L001**: keep the idea, set it at Vicenza train station.
- [ ] (2026-12-06) **Edvard: reference exam for the A1 claim.** CILS A1 (the strictest: past tense + imperative), CERT.IT or CELI? See `docs/curriculum.md`.
- [ ] (2026-12-06) **Legal panel: word-list terms.** De Mauro NVdB is all-rights-reserved and Kelly is CC BY-NC-SA. Both are used as internal references only and are never committed or shipped. Confirm this is fine.
- [ ] (2026-12-06) **Edvard: open questions in the world files** (`content/world/*.yaml`, the `open:` lists): Roger's age/job/village, the students' city, characters for the hotel, road trip and Sicily arcs.
- [x] (2026-12-06, done 2026-12-06) **L001 step 3 → 4 (Claude):** merge the 7 reviews into `content/drafts/L001.md` §4, write the §5 questions, status → step 4, commit.
- [x] (2026-12-06, replaced by the Q1–Q3 item below) **Edvard: answer the L001 §5 questions**.
- [x] (2026-12-06, done 2026-12-06: confirmed, source updated) **Dessert d-ciao-schiavo: read the Treccani entry for "ciao" directly** before status `checked`. So far: Wiktionary, Il Post, a newspaper citing Treccani.
- [x] (2026-12-06, done 2026-12-10: main pushed to 9a6b1c0) **Edvard: push the local commits.** The USB-debugging reminder moved to the phone-test item.
- [x] (2026-12-06, done 2026-12-06: Axel thread; new ending; light speaking L1–5) **Edvard: answer L001 §5 Q1–Q3** in `content/drafts/L001.md` (Q1 a light thread through L1–9, e.g. Axel travelling in Veneto; Q2 native check of the ending "Ciao, Teresa!"; Q3 speaking in L1–3: listen-and-repeat, no FSRS, self-rating after a mismatch). Then Claude runs step 5.
- [x] (2026-12-06, done 2026-12-06 in the L002 draft) **L002 must teach *come sta?* and *e Lei?*** The L001 note `n-ciao-register` promises it. Also reuse L001's owed words (ciao, buongiorno, mi chiamo, piacere, come stai?, bene, grazie, e tu?) in ≥ 2 of L002–L008.
- [ ] (2026-12-06) **App requirements from the L001 review** (for the app build):
  - stop after a chapter and resume later (Amira);
  - a "can't talk now" button on speaking items, with no penalty (Amira);
  - a "slower" button on every line (Bengt);
  - an audio-only replay (Amira);
  - the learner's own name in speaking (Amira, Linnea);
  - Swedish glosses no harder to read than the Italian (Bengt);
  - typed items in L1 do not count toward the production memory (SLA);
  - lenient spelling or word tiles in early dictation (Linnea);
  - re-queued exercises keep their `after:` chapter (devil's advocate);
  - a word root line at the word reveal (Bengt, idea).
- [ ] (2026-12-06) **Review page readability:** Swedish lines and notes are 15–16 px grey under 18 px Italian (Bengt). Consider the same size and a darker colour in `scripts/build-pages.mjs`.
- [x] (2026-12-06, done 2026-12-06: happy, L001 done) **Edvard: feedback on the refined L001** (step 6, `content/drafts/L001.md` §6). Then Claude marks it done and proposes L002's idea (Axel's thread, *essere* singular, *sono svedese*, *come sta? / e Lei?*).
- [ ] (2026-12-06) **Axel thread open questions** (`content/world/side.yaml` `threads`): why he gets stuck in Italy, and which lesson ends his thread. Can be decided lesson by lesson.
- [ ] (2026-12-06) **Native check of L001** by Edvard's Italian speakers. Ask about Teresa's "Grazie, Axel! Ciao!" and Luca's "Come stai?" to a stranger his age.
- [x] (2026-12-06, done 2026-12-06: keep, strike yes, add -o/-a note) **Edvard: step 2 for L002** in `content/drafts/L002.md` §2: keep, change or replace "Lei è tedesco?", and say whether a train strike (*sciopero*) is why Axel gets stuck.
- [ ] (2026-12-06; partly done 2026-12-06: rewritten from Linkiesta/Crusca, Cagliari, Molinelli/Raffaelli) **Dessert d-lei-signoria:** read the Accademia della Crusca text on *Lei / voi / tu* in full before status `checked`. Spanish influence as the origin is disputed, and the fascist ban needs a primary source.
- [x] (2026-12-06, done 2026-12-06: Q1 = B trimmed; Q2 → L003) **Edvard: answer L002 §5 Q1–Q2** in `content/drafts/L002.md`: Q1 split the -o/-a note (plurals to L021)? Q2 why Axel stays (the mother offers a room?). Then Claude runs step 5.
- [ ] (2026-12-06; the man and the mother answered: tu) **Native-check list for L002:** is Axel's "Buongiorno! Come sta?" to the mother natural (teacher: "polite and a bit textbook, believable")? Is "E Lei? Lei è italiana?" OK? Is "E Lei? Lei è italiano?" acceptable (teacher prefers "È italiano?")?
- [ ] (2026-12-06) **App ideas from the L002 review:** a one-line "last time" recap at the lesson start (Johan); a "can-do" line plus a progress count at the end (Elias); state honestly in the app description that the course targets A1, not A2 (Elias).
- [x] (2026-12-06, done 2026-12-06 in the L003 draft: grape harvest at Chiara's family vineyard) **L003 must give Axel a reason to stay** (Edvard, L002 §6). Starting point: the mother points at the town and says something long that he doesn't understand; L003's grammar is questions and *non*.
- [x] (2026-12-06, done 2026-12-06: vineyard yes, his word wishes) **Edvard: step 2 for L003** in `content/drafts/L003.md` §2: keep, change or replace "Non capisco!" (the vineyard and grape harvest as the reason Axel stays?).
- [x] (2026-12-06, done 2026-12-06) **Edvard: answer L003 §5 q1–q7** in `content/drafts/L003.md`: the F1 race (Monza?), how long the vineyard lasts, *passare del tempo*, the girl's name, the tedesco gag and the socks, the L005 hook, checker rule 6. Then Claude runs step 5.
- [x] (2026-12-06, done 2026-12-06: L005 became a core lesson after the slot swap and is done) **L005 (filler), decided by Edvard in L003 §5:** an afternoon of work in the vineyard; Axel realises there will be a dinner in the evening (q6); the girl says her name, Giulia (q4); one tedesco gag (q5); la nonna is there from the L003 ending. *Lui* could be a new word (Edvard used it in his L003 edit). **It must also reuse:** *Lei* and *e Lei?* (0 uses in L003), *come stai?* (last chance by L006), and all six L003 words, especially *non* with *sono/è*; *non mi chiamo* (teacher's idea). L003 is at the 80-word cap, so anything moved out of L003 lands here.
- [ ] (2026-12-06) **Native check, L003:** *Papà produce vino* (or *fa il vino*), "Perché… non capisco!" as an answer, "Chi è? Papà?" about a dog, Chiara's foreigner-talk offer "Aiutare papà… passare del tempo… sì?", n-cosa-come (*Cosa? / Come?* in speech).
- [ ] (2026-12-06) **Dessert d-soave-svevi:** read the Regione Veneto Soave guide the teacher cited (not yet read by Claude) and confirm the Suavi/Suavium claims.
- [ ] (2026-12-06) **Ideas from the L003 review (later lessons):** a wine label or menu as a reading text (Karin); *non fare complimenti* vs a Swede's reflex "nej tack" (devil's advocate; teacher to confirm); *che cosa* = "vilken sak" as a memory aid (Linnea; teacher to confirm); filler lessons that can be tested out of (Jonas; app requirement).
- [x] (2026-12-06, done 2026-12-06: "We are done with lesson 3") **Edvard: L003 step 6** — feedback on the refined draft, incl. the 10 deviations from his edits (§3 "Step 5") and whether to keep "Ho tempo!" (3 warns). Follow-up: does the vineyard's "one and a half lessons" mean L003 c2 + L005?
- [ ] (2026-12-06) **Native check, L003 (added in step 5):** "Eh… aiutare papà… passare del tempo… sì?", "Sì… perché no! Ho tempo!", n-tempo (tempo = time and weather).
- [ ] (2026-12-06; postponed to after L006; **updated 2026-12-08**) **Edvard: answer D1′–D9** in `proposals/procedure-decisions-2026-12-08.md` (updated for L005–L009; D1 is closed, and D1′ asks whether to test L003–L009 before writing L011). Then Claude implements what he chooses.
- [x] (2026-12-06, done 2026-12-06: swap; the filler moves to L008) **Edvard: the L005 slot**: swap with L008 (avere-sg + pronouns io/tu/lui/lei, ho fame/sete/anni, cane, vieni, side coniglio) or keep the filler.
- [x] (2026-12-06, done in the L006 draft 2026-12-06) **L006 must open with *il cane*** (moved from L005 because articles come in L006); the dinner with the relatives is the natural L006 scene ("Things around us": naming things on the table). Ask Edvard whether the dinner is L006 (the vineyard was to last 1.5 lessons).
- [x] (2026-12-06, done 2026-12-06 in chat) **Edvard: answer L005 §5 q1–q3** (the numbers 0–20; is the dinner L006; the tedesco gag in L005) and give step-6 feedback.
- [ ] (2026-12-06) **Native check, L005:** "Bruno non capisce! È tedesco!"; "Paola! Marco! Anna!" as the answer to "Chi è?"; "E Giulia? Lei ha fame!" (Edvard's step-6 edit; bare *e* is a side word); bare "Coniglio!"; *tengo fame* as southern; the n-lei-she claim that capital Lei is an optional convention (Crusca, via the teacher).
- [ ] (2026-12-06) **App and page requirements from the L005 review:** audio on every line, including the Swedish scene text (Oskar); skip or speed up audio of known words (Marco); dictation must accept h-less forms as typos (common_errors on dictation items, L005-e07); the review page's grey italics are hard to read (Oskar; see the font-size item).
- [ ] (2026-12-06) **Ideas for L006 (L005 review):** Bruno runs off with one of Axel's white socks (teaches *il cane*); the nonna's flask at dinner ("Hai sete?" / "Perché no?"); a recipe word or two; Giulia counting aloud on her fingers.
- [x] (2026-12-06, done in the L006 draft 2026-12-06: "Basta, grazie, signora!" / "Io sono la nonna!") **L006 must also teach *la signora*** (moved from L005 in step 5; L001 had promised it for L005).
- [x] (2026-12-06, done 2026-12-08: 1–8 in L011, Edvard's "due … otto"; 0 and 9–20 see the new item) **L011 must teach numbers 0–20** (moved from L005; Edvard: "put numbers in a later lesson"). The bar and prices fit.
- [ ] (2026-12-06; checked 2026-12-06 via search summaries: Roman road of 148 BC, consul Sp. Postumius Albinus, Genoa–Aquileia via Cremona, Verona, Vicenza; the modern walking route runs Vicenza – Lonigo (Colli Berici) – Zevio – Verona. Still to do: read one primary page before the dessert is final) **Verify before using: the Via Postumia** (Roman road, 148 BC, Genoa–Aquileia via Verona and Vicenza; today partly a walking route?) as the L006 dessert.
- [x] (2026-12-06, done 2026-12-06: A, Livigno in Italy) **Edvard: Livigno.** He placed the L006 backpacker (German, 50s) in "Livigno in the Swiss alps"; Livigno is in Italy (Lombardy, Sondrio, duty-free, on the Swiss border). Asked in chat whether to keep Livigno (Italy) or pick a Swiss town. Needed before the L006 draft.
- [ ] (2026-12-06; Edvard L006 §5 q3: no lesson number, "a later lesson") **A later dessert = tiramisù** (was: L014 dessert) (Edvard, L006 §2: "a promise that Tiramisu will be the dessert of lesson 12"; the L006 dessert says so). Note: L014 is now a Roger lesson (g-are-sg, "Roger's Italian"), so the story must give a reason for tiramisù, or the promise moves with the Axel thread. Verify the origin story (Treviso vs Friuli) before writing it.
- [ ] (2026-12-06) **The Via Postumia as the dessert of the walk to Verona** (the next Axel lesson after L006). Checked via search summaries: Roman road of 148 BC; the modern walking route Vicenza – Lonigo – Zevio – Verona. Read one full source first.
- [ ] (2026-12-06) **Owed words after L006** (checker): *Lei* alone (last chance L008), *capire, chi* (L003), *anni, come ti chiami?, sto bene* (2 more each); plus the ten L006 words. L008 is the filler "review of L001–L006".
- [ ] (2026-12-06) **Native check, L006:** every line; especially "Taglia! Taglia!" (= cut a bigger piece), "Signora? Io sono la nonna!", "No, sono svedese. E Lei?" to a hiker who said tu, "Basta! Non ho sete!" / "Perché no?", the n-basta claim about Swedish "basta", the d-grappa-vinacce facts.
- [x] (2026-12-06, done 2026-12-06) **Edvard: answer L006 §5 q1–q5** in `content/drafts/L006.md`: the grappa blackout line, his closing line, the tiramisù "lesson 12" promise, the vineyard near Lonigo (Via Postumia), the nonno's label and the glass "manick". Then Claude runs step 5.
- [ ] (2026-12-06) **App ideas from the L006 review:** a short "last time" recap after a break, without guilt (Peter); show promised desserts (tiramisù) under "next up" (Peter); stress/pronunciation hints for new words, e.g. for-KET-ta, TA-lja (Linnea).
- [ ] (2026-12-06) **Native check, L006 (additions from the review):** "Nonno! La forchetta!" for tiramisù (the teacher thinks a *cucchiaino* is usual); "Che cos'è?" at an object; "Basta così, grazie" as the common chunk; e05's trattoria scene.
- [ ] (2026-12-06) **A feminine -e noun with an article** (e.g. *la notte*, *la chiave*): when one is taught, add a typed article gap on it (Saga, SLA, L006 review).
- [x] (2026-12-06, done 2026-12-06: "I am done with the 5 first lessons"; q6 read as A) **Edvard: L006 step-6 feedback and §5 q6** (keep 93 words and 5 side words, or cut toward 80). Then L006 is done.
- [ ] (2026-12-06) **Native check, L006 step 5:** "Hai ancora sete?" (word order), "Ecco la pasta!", "Piacere, Axel. Sei tedesco?" (a relative greeting a guest at her family's table), "Il cane… non ha fame?" / "Sì, il cane ha fame!" (sì after a negative question).
- [x] (2026-12-06, done 2026-12-07: lesson 6 starts Jacob's story, core slot) **Edvard: the next lesson.** (1) Slot L008 (filler) or the 6th core lesson (slot L011: g-indef-article, "At the bar", order, ask the price, numbers 0–20; chunks vorrei, per favore, quanto costa?)? (2) His "una/uno need not be taught": drop g-indef-article as a grammar point, or keep it as a short note? Then he writes the draft proposal.
- [ ] (2026-12-06) **The curriculum after Edvard's filler change** (docs/curriculum.md: fillers written later, detached from the main stories): update content/curriculum.yaml to match (slot numbers, the "fillers more often early" layout), with his OK. Relates to D5.
- [ ] (2026-12-06) **Edvard: D1–D9** are due now (postponed to after L006).
- [x] (2026-12-07, done 2026-12-08: *vorrei* in L009; the numbers 1–12, *cento* and the price in L011, Edvard "1-12 is enough") **Place the numbers 0–20, *quanto costa?* and *vorrei*** (they were on the old L011 "At the bar" slot, which became L008; Edvard's L008 brief has none of them).
- [ ] (2026-12-07) **Slots for six stories:** the curriculum still rotates Roger, students, hotel, Sicily and Axel (ex road trip) from L012; Jacob has only L008–L009. Decide with Edvard how they share the slots.
- [ ] (2026-12-07) **World files for Jacob** (`content/world/jacob.yaml` open list): where in the US he is from, his relatives, the zio's name.
- [x] (2026-12-07, done 2026-12-07: A/B mix, see L008 §5) **Edvard: answer L008 §5 q1–q4** in `content/drafts/L008.md`: Jacob's family side (draft: morfar + morbror), keep the 5 side words, the lo/uno note in the lesson or "Läs mer", "Visito mio zio" vs "Vado a trovare mio zio". Then step 5.
- [ ] (2026-12-07) **App ideas from the L008 review:** a "skip speaking" button and a safe stop after chapter 1 (Amira); dictation must accept lei/Lei (Amira; L008-e06); a gist-listening task (Amira); an etymology box (Bengt). Pronunciation hints for new words now also cover z = ts/ds (*zio, zucchero*; Linnea).
- [ ] (2026-12-07) **For L009 (Verona, Jacob meets Axel):** *americano* as Jacob's nickname (story editor); the Arena (story editor); "vado a trovare" at the zio's (teacher, see L008 q4); more *una* input (SLA); owed words acqua, pane, forchetta, coltello, cane, chi, anni, come ti chiami?, sto bene.
- [ ] (2026-12-07) **Native check, L008:** every line; especially "Visito mio zio" (bookish per the teacher), "Un po' di latte… va bene. Grazie.", "Basta! Basta!" from a barista to a regular, "Un caffè per la signora, per favore.", "Lei è americano… e un po' italiano?", and the dessert's coffee names (caffellatte, latte macchiato).
- [x] (2026-12-07, done 2026-12-07) **Edvard: OK L008 as done** (step 6 applied). Then step 1 of L009. Facts for L009: Jacob's zio in Verona is his farbror (father's side); Jacob rides the autostrada north from Modena; Axel and the German hiker walk west from the Colli Berici the same morning.
- [ ] (2026-12-08) **Edvard: answer L009 §5 q1–q2** in `content/drafts/L009.md`: his wine line ("Sì" or "No, no!"), and the word aim 40–80 (raise, cut, or decide with the learner-test minutes). Then step 5.
- [x] (2026-12-08, done 2026-12-08: steps 3–6, commit 06af5f3) **L011 step 3** after L009 is done and Edvard answers D1′ (write L011 before or after his test of L003–L009). His sketch and Claude's notes: `content/drafts/L011.md` §1–2. First decision: the L009 cliffhanger has the engine dying, but the sketch pays for a tyre.
- [ ] (2026-12-08) **Native check, L009:** every line; especially "Basta così, grazie!", "Un po' più di pane", "La bottiglia… è tua.", "Il pane è tuo." (from the hiker), "Lei è americano?" from a cashier, "Un caffellatte… per chi?", and the dessert (Via Postumia).
- [ ] (2026-12-08) **App and content ideas from the L009 review:** a can-do line at the end of a lesson (Elias); pronunciation hints for gli (*bottiglia*) and double ll (*mille, caffellatte*) (teacher); "lär dig som en fras" next to chunks (Linnea). For L011: the nonna's wine as Axel's gift at the zio's (story editor); Hellas Verona banter (Elias); owed *io, vieni, nonna, nonno, anni, come ti chiami?, sto bene, cane, forchetta, coltello*.
- [x] (2026-12-08, done 2026-12-09: commit f9606e4) **Edvard: answer L011 §5 q3–q7** (content/drafts/L011.md; from the second review round, 6 agents, commit e204b1e): q3 the bill (3 panini for €5; recommended: back to one panino), q4 the engine runs at idle vs is dead, q5 the length (91 words; cuts listed with savings), q6 the dessert (Soldi vs coins; lyric unverified, sources do not support "hör av sig för pengar", copyright check with panel-legal-privacy), q7 plot holes (how Lucia knows his name; three men on one bike; "tysken"). Then L011 → done.
- [ ] (2026-12-08) **Place *mi piace / ti piace?*** (removed from L011 by Edvard: "krystat"; slot chunk place open in content/curriculum.yaml and docs/curriculum.md; the system comes in L033).
- [ ] (2026-12-08) **Place the numbers 0 and 9–20** (L011 teaches 1–8 only; L005 lists *nove* as a name).
- [ ] (2026-12-08) **Native check, L011:** every line; especially "Il motore… mamma mia!", "In tutto costano centootto euro", "Mi scusi, non ho più soldi.", "Julian, hai qualche euro?", "Va bene così, Giacomo!", "Non c'è tempo, andiamo!", the dessert.
- [ ] (2026-12-08) **Next lessons must reuse** *soldi, poi, in tutto, cinquanta* (each met once in the L011 story).
- [ ] (2026-12-08) **App: drill the numbers one by one.** w-numeri is one dictionary item (2–8), but the drill must test each number on its own and out of order; one FSRS card would hide a sei/sette mix-up (L011 review: Jonas, SLA researcher, devil's advocate). Later: a "listen and pick the price" exercise type (SLA researcher).
- [ ] (2026-12-09) **Copyright check before publishing: lyric quotes in desserts** (first case: d-soldi-mahmood, L011, two lines of "Soldi" by Mahmood/Dardust/Charlie Charles). Credit alone is not enough; the quotation right (Swedish upphovsrättslagen 22 §, EU InfoSoc art. 5(3)(d), Italian LdA art. 70) needs a short, exact quote that serves a purpose (commentary or teaching), with source and authors. Ask panel-legal-privacy first; before a paid launch, a lawyer or the publisher. Edvard asked 2026-12-09 how to check.
- [ ] (2026-12-09) **Dessert d-euro-monete is parked** (lesson: null; written for L011, replaced by Soldi). Use it in a later money lesson; its sources still need a check.
- [ ] (2026-12-09) **L014 (students): the Gotland build-up** (Edvard): the Italians want to see Sweden before they leave; Luca likes sheep and is captivated by Gotland's flag (a ram), so the four (Alice, Luca, Marta, Felix) decide on Gotland as a last trip before the summer break. Grammar g-are-sg stays. Check the flag facts (Gotland's coat of arms and flag: the ram, "Gotlandsbaggen") before using them.
- [x] (2026-12-09; q5 done 2026-12-10: never force owed words, window 7, owed-soon report; q6 done 2026-12-10: A, no marker, "too early") **L014 q6:** q6 a line-level marker so a word in a line can name its own entry (`guarda{w-guarda}`), for imperatives and homographs; build after the other session has committed its checker changes (rules.mjs, checker-config.mjs are staged by it).
- [x] (done 2026-12-10: Edvard chose the letter from Marta and Luca) (2026-12-10; asked as q0 in content/drafts/L015.md, Claude recommends Teresa) **L015: the letter** (L014's cliffhanger, Edvard): Alice finds an unusual letter in her mailbox. Who sent it is open; ask Edvard at L015 step 1, with the owed-soon list (due by L015: *anno*, *sto bene*).
- [x] (2026-12-10, done 2026-12-10: Edvard "L014 is done") **L014 step 6:** waiting for Edvard's feedback on the refined draft; then done (status: draft until his native check; *Che strano…* needs a native check like all Italian).
- [ ] (2026-12-10) **Fillers and the reuse window:** the checker's 7-lesson window counts written lessons. Fillers (E004, E007, E013, E016 …) are written later and a flawless learner skips them, so when the first E lesson is written: decide whether it counts toward the window (Claude's view: no, count core lessons only, since the stories must work without fillers). Ask Edvard then.
- [ ] (2026-12-09) **Ideas from the L014 reviews** (not decided): "Beee!" (Luca's headphones come unplugged; Italian *bee*, Swedish *bä*, needs a check) for L017; Felix more Swedish than the Swede as a running gag; football (Oskar); a who's-who card before a lesson in a returning arc (Linnea); tap an option to hear it (Oskar); stress mark for *comunico* in the audio check (teacher); interleave a di/a/in item (SLA researcher).
- [x] (done 2026-12-10: the letter and the dinner; g-are-pl moved to L017) (2026-12-09) **L015 (students): content open**, between the build-up and the trip. Grammar g-are-pl stays.
- [ ] (2026-12-09) **L017 (students): the group on Gotland.** Grammar g-essere-avere-pl (siamo, siete, sono) suits a group trip.
- [ ] (2026-12-09) **Roger: when does his arc start?** Not decided (Edvard: after L017 "not decided yet").

# APP v1 (branch app-v1, worktree .claude/worktrees/app-v1; progress log in its docs/app-build-plan.md)
- [x] (2026-12-10, done 2026-12-10) Steps 1–6 built: setup, content build, storage + backup, FSRS engine, answer checking, all screens; bug review and screen tests (commit 73bcb96).
- [x] (2026-12-10, done 2026-12-10, abcd123) **Linter:** Oxlint (not ESLint: typescript-eslint doesn't support TypeScript 7), in `npm run check`.
- [x] (2026-12-10, done 2026-12-10, 3db8dbd) **Note style setting:** bold + italics (default) / dark green / dark blue, for words marked `*…*`.
- [x] (2026-12-10, done 2026-12-10, 3db8dbd) **Feedback colours, four tiers.**
- [x] (2026-12-10, moved 2026-12-10 to LONG TERM) ~~Languages~~: postponed by Edvard: "this app will be niched towards swedes".
- [x] (2026-12-10, done 2026-12-10, 3db8dbd) **Leech line 5 → 8.**
- [x] (2026-12-10, done 2026-12-10, 0055432) **Hidden words + "Lägg till fler ord"** in the dojo. Edge rule (when nothing at all is due, adding is always allowed): OK'd by Edvard 2026-12-10.
- [x] (2026-12-10, done 2026-12-10, 559d5e6 + 9a6b1c0) **Content: mark Italian words with `*…*`**: 311 texts in 23 files, by hand; the app renders marks in meanings, feedback, hints, titles and desserts; the checker blocks an unpaired `*`; the lesson-loop skill tells new lessons to mark. Story Swedish (translations, narration) is dark grey #55534c.
- [x] (2026-12-10, done 2026-12-10: Edvard "Good, leave all those cases out") **Edvard: glance at the marking** in the review pages (`npm run pages`, marks show bold italic) or in the app. Judgement calls to check: loanwords in a Swedish sense left plain (espresso, grappa, grappan, cappuccinon, tiramisùn, "latte" as Swedes say it); proper names plain (Via Postumia, Bassano del Grappa, Arco dei Gavi, Mamma Erasmus); Latin plain (cuniculus, Suavium); lesson themes and story chapter titles plain. The *-i* in g-prep-di-a-in's note says "på *i*" (no hyphen, as written).
- [x] (2026-12-10, dropped 2026-12-12) **Learner-test view asterisks:** the view was deleted.
- [ ] (2026-12-10) **Verb grid content:** the Lesson Builder adds `type: verb-grid` exercises (`verb`, optional `tense`, optional `models`; docs/content-model.md P8); irregular verbs need `tables` from Edvard's grammar book. The app side is done (d7ec066).
- [x] (2026-12-10, done 2026-12-10) **Grid pass-mark rule** (one exercise, right only if every blank is right): OK'd by Edvard.
- [ ] (2026-12-10) **Verb grid `then:` follow-up sentence** (the archived L001 example has one): not shown by the app yet; the build warns.
- [x] (2026-12-10, superseded 2026-12-10) ~~Edvard: push app-v1 yourself~~: app-v1 is merged into main; push main instead (next line).
- [x] (2026-12-10, done 2026-12-10: origin/main reached 9a6b1c0 during the session) **Edvard: push main yourself.** Later memory commits still need a push. Claude's push failed (no GitHub credentials in Claude's shell; earlier also the safety check). Run `git -C C:\Ego\Hippolangus push origin main`. The branch app-v1 needs no push (merged); its worktree `.claude/worktrees/app-v1` can be removed with `git worktree remove .claude/worktrees/app-v1` once you are happy.
- [ ] (2026-12-10) **App name:** not decided (Hippolangus is the placeholder).
- [x] (2026-12-10, done 2026-12-10, ae13167) **FSRS over weeks + a break:** tests pass (8 weeks daily; a 2-month break piles up all due words, least remembered first).
- [x] (2026-12-10, done 2026-12-10, d7ec066) **Verb grid exercise (app side).**
- [ ] (2026-12-10; route changed 2026-12-11) **Phone test via GitHub Pages**: Swetaly is private and the free plan serves Pages only from public repos (Edvard saw the Upgrade screen), so Edvard chose the **public repo biketoured/swetaly-app**. Ready: branch **site** in `.web/` (83cdd5e; one orphan history, author biketoured@users.noreply.github.com), made by `npm run web` in app/. Edvard: (1) DONE: Edvard created the public repo **italianized** (2026-12-11); (2) `git -C C:/Ego/Hippolangus/.web push https://github.com/biketoured/italianized.git site:main`; (3) italianized → Settings → Pages → branch main, / (root); (4) phone: https://biketoured.github.io/italianized/ → Install app. Never make Swetaly public. The old gh-pages branch (private email) stays local/private only.
- [x] (2026-12-10, done 2026-12-10) **Merge app-v1 into main** (Edvard asked).
- [ ] (2026-12-10) **npm audit: 4 moderate, build tools only** (glob, minimatch under vite-plugin-pwa → workbox-build). Not in the shipped app. The only offered fix downgrades vite-plugin-pwa to 1.1.0 (breaking). Re-check when workbox-build moves past glob ^11.
- [ ] (LATER) Simulated learner over months (Edvard: later).
- [x] (done 2026-12-11: all six answered, applied in step 5) (2026-12-10) **L015 step 4:** six questions in content/drafts/L015.md §5.
- [ ] (2026-12-11) **Design page: Edvard tries #/design** (merged cbdaf1e; 84 app tests). Not yet visually checked in a real browser. On the test site from site 65e3232 (built 2026-12-11 22:57, Edvard asked); live once he pushes (the site at https://biketoured.github.io/italianized/ answered 200 with the earlier build 83cdd5e, which he pushed). He sends "Kopiera ändringar" text or layout wishes; Claude makes them permanent in style.css.
- [ ] (2026-12-11) **L015 step 6:** Edvard reads the refined draft (content/drafts/L015.md, build/pages/L015.html) and gives feedback in §6; then done. Unchecked facts: Swedish "student" from Latin (SAOB); the 1946 Naples/Trento results are from Il Post only.

## Edvard's phone-test feedback (2026-12-12)
- [x] (2026-12-12) Titles he added fixed (lists → {sv, en}, marks, typos; L012's literal "(REMOVED TWO LINES)" broke the YAML). Commit b06c596.
- [x] (2026-12-12) Andare note split: n-verb-groups (verb groups) + n-four-irregular (avere/essere/fare/andare), both in L012. b06c596.
- [x] (2026-12-12) Phrases are one tap target (Ci vediamo, Va bene … 25 phrases). 44d3fd0, test added.
- [x] (2026-12-12, Edvard: keep them removed; c1 ids renumbered 01–17, 61301f3) **L012: "Anche io!" and "Io sono qui per un anno." removed by Edvard** → 3 new warns (anche 1× in the story, qui 1×; aim ≥2). Ask: restore one line, or accept.
- [x] (2026-12-12, Edvard: keep caffellatte) **caffellatte → "caffé latte"?** Edvard asked. Italian spelling is *caffè* (grave accent), and *caffellatte* is a standard Italian word (one word). Ask before changing. Occurs: fun-facts.yaml, L009 (3 lines), a1.yaml (w-caffellatte, latte note).
- [ ] (2026-12-12) **"Word list needs more phases: Nuovo, …"** message cut off. Ask what phases (level names in the Ordlista?).
- [x] (2026-12-12, e884fb8: every *…* text + note example lines, content.marks, one app-wide TapProvider) **Tap-to-know in grammar sections:** all Italian marked words should show meaning (tap bar), not only play audio. Decide: tap bar everywhere vs grammar only; build-time gloss of every mark.
- [x] (2026-12-12, 0b063bd: undo back to the first card of the visit) **Anki: go back to the previous card.** Recommended: undo the last rating (Anki-style; an `undo` event type exists).
- [ ] (2026-12-12) **CL line under the Italian (todo E5) not built.** Decide the source: authored per line, or assembled from dictionary glosses.
- [x] (2026-12-12, now "*-e* kan vara båda") **"hermafroditisk"** in the g-gender-def-sg title "*-e* är hermafroditisk" is imprecise (each -e word has one gender). Suggestion only.
- [ ] (2026-12-12) **Edvard's backup** (Settings → Gör backup nu → share → save in C:\Ego\Hippolangus\.scratch\) for analysing his test.
- [x] (2026-12-12, Edvard: keep the Swedish ones for now) **"Word list needs more phases"**. Italian name sets moved to the long-term plan below.
- [x] (2026-12-12, 67a44e3 + 392bd0b: Claude wrote cl on all 286 lines; "Ordagrant" switch; checker rule cl; lesson-loop writes it in the last step) **CL line (word-for-word Swedish):** Edvard: assemble from dictionary meanings; where a word has two meanings, a cheap model (Haiku) picks; he edits by hand. Open: where it is stored (proposed: `cl:` on each story line) and how the toggle looks. Then generate for L001–L015.
- [ ] (2026-12-12; slower growth DONE 14dc230, coreGrowth 0.5) **The twelve core verbs** (quickitalian.eu "Italian Irregular Verbs", ordered by corpus frequency): essere, avere, fare, dire, potere, volere, dovere, sapere, andare, stare, venire, dare. Edvard wants a verb tree (present table) for each, and slower progress for them in the grammar dojo than other verbs. Today only essere and avere have a present table; andare has vado/vai, volere only the conditional; the other 8 are not in the dictionary. Curriculum: fare/stare L020, volere/potere L027, andare/venire/uscire L032, dovere L041; dire, sapere, dare have no grammar point. Open questions to Edvard (see the reply 2026-12-12).
- [x] (2026-12-12, Edvard: in L005 instead, "Faccio così.", 1343a02) **faccio before L020:** n-three-irregular names *fare → faccio*, but fare is taught only in L020. Proposal: a chunk in L017 (Gotland; Luca loves sheep): "Che fai?" "Faccio una foto!".
- [x] (superseded by the next build) **Test site a82a9ed** (undo, tap-to-know everywhere, phrases): waiting for Edvard's push.
- [ ] (2026-12-12) **Edvard edits the CL lines** (cl: on each story line, L001–L015). Then check them in the app with "Ordagrant".
- [ ] (2026-12-12) **L005 after adding faccio:** 6 new warnings (11 new words, slot 10; 4 side words; faccio 1× in the story and never reused). Suggestion for Edvard: Axel copies the nonna, "Faccio così?" "Sì, così!" (faccio 2×, così 2×). Reuse faccio in a later lesson.
- [ ] (2026-12-12) **The twelve core verbs, full trees and grammar:** later lessons, as each lesson teaches them (Edvard). Not now.
- [ ] (LATER, 2026-12-12) **Italian names for the word-list / dojo progress stages** (Edvard: Swedish for now, keep these for the long-term plan): plants *Seme · Germoglio · Pianta · Albero* (Claude's pick); plain *Nuovo · In corso · Quasi · Saputo*; personal *Nuovo · Visto · Quasi · Mio*.
- [ ] (2026-12-12) **Test site 63abca9** (undo, tap-to-know everywhere, phrases, faccio, core verbs, Ordagrant): waiting for Edvard's push.
- [ ] (2026-12-12) **Next (Edvard):** answer the questions and decisions due after the app test.
- [ ] (2026-12-12) **D1 build:** lesson field `ending: [line ids]`; those lines move to the last screen after the dessert. Add to L014 (and other lessons ending on a hook); Lesson Builder fills it.
- [ ] (2026-12-12) **F3 build:** today's grammar marked in the story with colour + underline (colour blindness); colour on the design page.
- [ ] (2026-12-12) **D3 build:** "Tidigare…": three old lines in audio open each lesson, under 20 s, skippable. Details to settle when building (which lines, who picks).
- [ ] (2026-12-12) **Plans to write (B4): accounts/sync and streaks.** A written plan each: costs, risks (GDPR for sync; guilt for streaks, against the niche), options. Not building.
- [ ] (2026-12-12) **New palette:** Edvard updates the palette soon (mild colours + one accent). Apply it via the design page / style.css when he sends it.
- [ ] (2026-12-12) **B2 (Edvard):** the 30-minute Duolingo check (Swedish → Italian: do its explanations ever mention Swedish?). Relevant to his promise's "Till skillnad från Duolingo".
- [ ] (LATER, 2026-12-12) **B3 friends' test** (Edvard: later). Needs a native check of the lessons first; panel: 7 lessons, not 3.

## Edvard's phone-test backup (analysed 2026-12-12; .scratch/hippolangus-backup-2026-12-12.txt, script .scratch/analyse-backup.mjs)
- [ ] (2026-12-12) **Dojo shows a card again 1–2 s after Igen/Svårt** (13 times in his log). Cause (queues.ts dueForDojo): learning cards due within learnAheadMinutes (20) are shown when nothing else is due, as Anki does. Proposal: a card never comes back within N cards / 1 minute; otherwise "Klart för nu, X ord kommer tillbaka om några minuter". Ask Edvard.
- [ ] (2026-12-12) **Lesson minutes are wall-clock:** L001 practice logged 375.1 min (active ≈ 1.9 min; he stopped 01:05→07:19). L006 32.2 vs ≈ 8.7, L009 37 vs ≈ 7.2. Fix: count active time (gaps > 5 min dropped) in lesson-finish.minutes.
- [ ] (2026-12-12) **Correct Italian graded wrong:** L012-e04 "vivo qui" (vivere, correct; taught word is abitare); L015-e05 "vorresti festeggiare con me" (correct, conditional; want "Vuoi …"). Proposal: accept as "almost: rätt italienska, men här övar vi …" via accept/common_errors.
- [ ] (2026-12-12) **Phone autocorrect in answers:** "alice vive in limone" (Linköping → limone), "alice abbia a linkoping", "Teresa ety". The inputs set autocorrect=off; Gboard may ignore it. Ask which keyboard he used.
- [ ] (2026-12-12) **Same wrong option twice on the second try** (4 times: L003-e01, L009-e06, L012-e05, L014-e03). Ask Edvard: deliberate testing, or did the feedback not show the right answer clearly?
- [ ] (2026-12-12) **Undo hides mistakes from the pass mark:** e.g. L005 "Sono fame" undone → 9/9. 21 exercise answers undone in total (mostly his testing). Decide whether a lesson's first-try score should count undone answers.
- [ ] (2026-12-12) **Failed lessons are retaken at once and passed:** L002 4/7 → 7/7 in 1.0 min; L003 4/7 → 5/7 in 1.1 min. Immediate retry tests short-term memory. Decide later (e.g. retry shuffles, or next day).
- [ ] (2026-12-12) **"Jag sa det" accepted a real error:** L008-e06 dictation "un'americana" (want "americano"). Consider showing the difference before the override.
- [ ] (2026-12-12) **Re-taps:** 19 times the same word tapped again within 1.5 s (come ti chiami 10×, sto bene 8× in L005). Probably replaying the sound; ask Edvard.
