# To-do list

Format: `- [ ] (date added) task — context`. When finished: `- [x] (date added, done date) …`

---

# IMMINENT (short term)

## Decisions needed (Edvard)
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
- [x] (2026-12-06, done 2026-12-07) **Readiness for the 5-lesson phone test:** `proposals/phone-test-readiness-2026-12-06.md`. Decided: learner view (B), Edvard alone, home Wi-Fi, no mic, in-page log, one sitting for L001–L006. Built: `tools/learner-test/` (README there).
- [ ] (2026-12-07) **Edvard: run the learner test** (L001–L006 in one sitting): `npm run learner`, then `npm run serve:learner`, and paste the "Kopiera" results to Claude. Before that: the route on a work laptop (USB vs Wi-Fi, see below), and switch Windows' network type for "Error 404: WiFi not found…" from Public to Private if Wi-Fi.
- [ ] (2026-12-07) **Edvard: is a local web server on this work laptop OK** under company policy? The PC has the company VPN adapter "SKAB VPN - Win11". The USB route (`--host 127.0.0.1`) listens on no network at all.
- [ ] (2026-12-07) **Analyse the learner-test results** when Edvard pastes them: minutes per lesson, where he stopped, lookups per lesson, wrong/override items (content fixes), comments.
- [ ] (2026-12-07) **Switch `scripts/build-pages.mjs` to `scripts/lib/roles.mjs`** (two copies of the role labels today; can drift). Wait until no session edits build-pages.
- [ ] (2026-12-07) **Update long memory and `docs/v1-scope.md` "Go / stop"**: the 2-week test was replaced by a one-sitting usability test (Edvard, 2026-12-07). Done in long memory; v1-scope still says "two weeks of daily use".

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

---

# LONG TERM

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
- [ ] (2026-12-05) **From repo round 2, §3 "Later" (Edvard, 2026-12-05):**
  - Scripted dialogues where you play a story character (Q14; same as N5).
  - Film or song clips as the lesson "dessert", if rights can be cleared (Q13).
  - Word-by-word read-along highlighting (needs pre-recorded audio with timings).
  - Pre-recorded audio named by a fingerprint of the Italian sentence. Free browser voices for testing; a paid voice (e.g. Azure) before going public, never the free Edge voices (unclear rights).
  - Optional AI re-check of rejected answers with the learner's own key, which can only accept. Off by default; privacy notice; never in the main flow.
  - Placement and skip-ahead tests (also C8). "I already know this" marking (recognition only). Next interval on grade buttons (advanced view). Import your own texts or a class word list. Anki export with typed-answer cards. Coverage vs an Italian frequency list (builds on R11).
  - Content rule: dialect forms get "that's Calabrian; standard is …", not "wrong".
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
- [ ] (2026-12-06) **Edvard: push the local commits** (9+ ahead of origin). Also turn off USB debugging on the phone after the tests.
- [x] (2026-12-06, done 2026-12-06: Axel thread; new ending; light speaking L1–5) **Edvard: answer L001 §5 Q1–Q3** in `content/drafts/L001.md` (Q1 a light thread through L1–9, e.g. Axel travelling in Veneto; Q2 native check of the ending "Ciao, Teresa!"; Q3 speaking in L1–3: listen-and-repeat, no FSRS, self-rating after a mismatch). Then Claude runs step 5.
- [x] (2026-12-06, done 2026-12-06 in the L002 draft) **L002 must teach *come sta?* and *e Lei?*** The L001 note `n-ciao-register` promises it. Also reuse L001's owed words (ciao, buongiorno, mi chiamo, piacere, come stai?, bene, grazie, e tu?) in ≥ 2 of L002–L006.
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
- [x] (2026-12-06, done 2026-12-06: Q1 = B trimmed; Q2 → L003) **Edvard: answer L002 §5 Q1–Q2** in `content/drafts/L002.md`: Q1 split the -o/-a note (plurals to L020)? Q2 why Axel stays (the mother offers a room?). Then Claude runs step 5.
- [ ] (2026-12-06; the man and the mother answered: tu) **Native-check list for L002:** is Axel's "Buongiorno! Come sta?" to the mother natural (teacher: "polite and a bit textbook, believable")? Is "E Lei? Lei è italiana?" OK? Is "E Lei? Lei è italiano?" acceptable (teacher prefers "È italiano?")?
- [ ] (2026-12-06) **App ideas from the L002 review:** a one-line "last time" recap at the lesson start (Johan); a "can-do" line plus a progress count at the end (Elias); state honestly in the app description that the course targets A1, not A2 (Elias).
- [x] (2026-12-06, done 2026-12-06 in the L003 draft: grape harvest at Chiara's family vineyard) **L003 must give Axel a reason to stay** (Edvard, L002 §6). Starting point: the mother points at the town and says something long that he doesn't understand; L003's grammar is questions and *non*.
- [x] (2026-12-06, done 2026-12-06: vineyard yes, his word wishes) **Edvard: step 2 for L003** in `content/drafts/L003.md` §2: keep, change or replace "Non capisco!" (the vineyard and grape harvest as the reason Axel stays?).
- [x] (2026-12-06, done 2026-12-06) **Edvard: answer L003 §5 q1–q7** in `content/drafts/L003.md`: the F1 race (Monza?), how long the vineyard lasts, *passare del tempo*, the girl's name, the tedesco gag and the socks, the L004 hook, checker rule 6. Then Claude runs step 5.
- [x] (2026-12-06, done 2026-12-06: L004 became a core lesson after the slot swap and is done) **L004 (filler), decided by Edvard in L003 §5:** an afternoon of work in the vineyard; Axel realises there will be a dinner in the evening (q6); the girl says her name, Giulia (q4); one tedesco gag (q5); la nonna is there from the L003 ending. *Lui* could be a new word (Edvard used it in his L003 edit). **It must also reuse:** *Lei* and *e Lei?* (0 uses in L003), *come stai?* (last chance by L005), and all six L003 words, especially *non* with *sono/è*; *non mi chiamo* (teacher's idea). L003 is at the 80-word cap, so anything moved out of L003 lands here.
- [ ] (2026-12-06) **Native check, L003:** *Papà produce vino* (or *fa il vino*), "Perché… non capisco!" as an answer, "Chi è? Papà?" about a dog, Chiara's foreigner-talk offer "Aiutare papà… passare del tempo… sì?", n-cosa-come (*Cosa? / Come?* in speech).
- [ ] (2026-12-06) **Dessert d-soave-svevi:** read the Regione Veneto Soave guide the teacher cited (not yet read by Claude) and confirm the Suavi/Suavium claims.
- [ ] (2026-12-06) **Ideas from the L003 review (later lessons):** a wine label or menu as a reading text (Karin); *non fare complimenti* vs a Swede's reflex "nej tack" (devil's advocate; teacher to confirm); *che cosa* = "vilken sak" as a memory aid (Linnea; teacher to confirm); filler lessons that can be tested out of (Jonas; app requirement).
- [x] (2026-12-06, done 2026-12-06: "We are done with lesson 3") **Edvard: L003 step 6** — feedback on the refined draft, incl. the 10 deviations from his edits (§3 "Step 5") and whether to keep "Ho tempo!" (3 warns). Follow-up: does the vineyard's "one and a half lessons" mean L003 c2 + L004?
- [ ] (2026-12-06) **Native check, L003 (added in step 5):** "Eh… aiutare papà… passare del tempo… sì?", "Sì… perché no! Ho tempo!", n-tempo (tempo = time and weather).
- [ ] (2026-12-06; postponed by Edvard to after L005) **Edvard: answer D1–D9** in `proposals/procedure-review-2026-12-06.md` (pause after L005 for the 2-week test; native check now; reviewers 7 → 5/3; arc outlines; flexible slots; checker tuning; automation; time logging; grade codes). Then Claude implements what he chooses before L004 step 3.
- [x] (2026-12-06, done 2026-12-06: swap; the filler moves to L006) **Edvard: the L004 slot**: swap with L006 (avere-sg + pronouns io/tu/lui/lei, ho fame/sete/anni, cane, vieni, side coniglio) or keep the filler.
- [x] (2026-12-06, done in the L005 draft 2026-12-06) **L005 must open with *il cane*** (moved from L004 because articles come in L005); the dinner with the relatives is the natural L005 scene ("Things around us": naming things on the table). Ask Edvard whether the dinner is L005 (the vineyard was to last 1.5 lessons).
- [x] (2026-12-06, done 2026-12-06 in chat) **Edvard: answer L004 §5 q1–q3** (the numbers 0–20; is the dinner L005; the tedesco gag in L004) and give step-6 feedback.
- [ ] (2026-12-06) **Native check, L004:** "Bruno non capisce! È tedesco!"; "Paola! Marco! Anna!" as the answer to "Chi è?"; "E Giulia? Lei ha fame!" (Edvard's step-6 edit; bare *e* is a side word); bare "Coniglio!"; *tengo fame* as southern; the n-lei-she claim that capital Lei is an optional convention (Crusca, via the teacher).
- [ ] (2026-12-06) **App and page requirements from the L004 review:** audio on every line, including the Swedish scene text (Oskar); skip or speed up audio of known words (Marco); dictation must accept h-less forms as typos (common_errors on dictation items, L004-e07); the review page's grey italics are hard to read (Oskar; see the font-size item).
- [ ] (2026-12-06) **Ideas for L005 (L004 review):** Bruno runs off with one of Axel's white socks (teaches *il cane*); the nonna's flask at dinner ("Hai sete?" / "Perché no?"); a recipe word or two; Giulia counting aloud on her fingers.
- [x] (2026-12-06, done in the L005 draft 2026-12-06: "Basta, grazie, signora!" / "Io sono la nonna!") **L005 must also teach *la signora*** (moved from L004 in step 5; L001 had promised it for L004).
- [x] (2026-12-06, done 2026-12-08: 1–8 in L008, Edvard's "due … otto"; 0 and 9–20 see the new item) **L008 must teach numbers 0–20** (moved from L004; Edvard: "put numbers in a later lesson"). The bar and prices fit.
- [ ] (2026-12-06; checked 2026-12-06 via search summaries: Roman road of 148 BC, consul Sp. Postumius Albinus, Genoa–Aquileia via Cremona, Verona, Vicenza; the modern walking route runs Vicenza – Lonigo (Colli Berici) – Zevio – Verona. Still to do: read one primary page before the dessert is final) **Verify before using: the Via Postumia** (Roman road, 148 BC, Genoa–Aquileia via Verona and Vicenza; today partly a walking route?) as the L005 dessert.
- [x] (2026-12-06, done 2026-12-06: A, Livigno in Italy) **Edvard: Livigno.** He placed the L005 backpacker (German, 50s) in "Livigno in the Swiss alps"; Livigno is in Italy (Lombardy, Sondrio, duty-free, on the Swiss border). Asked in chat whether to keep Livigno (Italy) or pick a Swiss town. Needed before the L005 draft.
- [ ] (2026-12-06; Edvard L005 §5 q3: no lesson number, "a later lesson") **A later dessert = tiramisù** (was: L012 dessert) (Edvard, L005 §2: "a promise that Tiramisu will be the dessert of lesson 12"; the L005 dessert says so). Note: L012 is now a Roger lesson (g-are-sg, "Roger's Italian"), so the story must give a reason for tiramisù, or the promise moves with the Axel thread. Verify the origin story (Treviso vs Friuli) before writing it.
- [ ] (2026-12-06) **The Via Postumia as the dessert of the walk to Verona** (the next Axel lesson after L005). Checked via search summaries: Roman road of 148 BC; the modern walking route Vicenza – Lonigo – Zevio – Verona. Read one full source first.
- [ ] (2026-12-06) **Owed words after L005** (checker): *Lei* alone (last chance L006), *capire, chi* (L003), *anni, come ti chiami?, sto bene* (2 more each); plus the ten L005 words. L006 is the filler "review of L001–L005".
- [ ] (2026-12-06) **Native check, L005:** every line; especially "Taglia! Taglia!" (= cut a bigger piece), "Signora? Io sono la nonna!", "No, sono svedese. E Lei?" to a hiker who said tu, "Basta! Non ho sete!" / "Perché no?", the n-basta claim about Swedish "basta", the d-grappa-vinacce facts.
- [x] (2026-12-06, done 2026-12-06) **Edvard: answer L005 §5 q1–q5** in `content/drafts/L005.md`: the grappa blackout line, his closing line, the tiramisù "lesson 12" promise, the vineyard near Lonigo (Via Postumia), the nonno's label and the glass "manick". Then Claude runs step 5.
- [ ] (2026-12-06) **App ideas from the L005 review:** a short "last time" recap after a break, without guilt (Peter); show promised desserts (tiramisù) under "next up" (Peter); stress/pronunciation hints for new words, e.g. for-KET-ta, TA-lja (Linnea).
- [ ] (2026-12-06) **Native check, L005 (additions from the review):** "Nonno! La forchetta!" for tiramisù (the teacher thinks a *cucchiaino* is usual); "Che cos'è?" at an object; "Basta così, grazie" as the common chunk; e05's trattoria scene.
- [ ] (2026-12-06) **A feminine -e noun with an article** (e.g. *la notte*, *la chiave*): when one is taught, add a typed article gap on it (Saga, SLA, L005 review).
- [x] (2026-12-06, done 2026-12-06: "I am done with the 5 first lessons"; q6 read as A) **Edvard: L005 step-6 feedback and §5 q6** (keep 93 words and 5 side words, or cut toward 80). Then L005 is done.
- [ ] (2026-12-06) **Native check, L005 step 5:** "Hai ancora sete?" (word order), "Ecco la pasta!", "Piacere, Axel. Sei tedesco?" (a relative greeting a guest at her family's table), "Il cane… non ha fame?" / "Sì, il cane ha fame!" (sì after a negative question).
- [x] (2026-12-06, done 2026-12-07: lesson 6 starts Jacob's story, core slot) **Edvard: the next lesson.** (1) Slot L006 (filler) or the 6th core lesson (slot L008: g-indef-article, "At the bar", order, ask the price, numbers 0–20; chunks vorrei, per favore, quanto costa?)? (2) His "una/uno need not be taught": drop g-indef-article as a grammar point, or keep it as a short note? Then he writes the draft proposal.
- [ ] (2026-12-06) **The curriculum after Edvard's filler change** (docs/curriculum.md: fillers written later, detached from the main stories): update content/curriculum.yaml to match (slot numbers, the "fillers more often early" layout), with his OK. Relates to D5.
- [ ] (2026-12-06) **Edvard: D1–D9** are due now (postponed to after L005).
- [x] (2026-12-07, done 2026-12-08: *vorrei* in L007; the numbers 1–12, *cento* and the price in L008, Edvard "1-12 is enough") **Place the numbers 0–20, *quanto costa?* and *vorrei*** (they were on the old L008 "At the bar" slot, which became L006; Edvard's L006 brief has none of them).
- [ ] (2026-12-07) **Slots for six stories:** the curriculum still rotates Roger, students, hotel, Sicily and Axel (ex road trip) from L011; Jacob has only L006–L007. Decide with Edvard how they share the slots.
- [ ] (2026-12-07) **World files for Jacob** (`content/world/jacob.yaml` open list): where in the US he is from, his relatives, the zio's name.
- [x] (2026-12-07, done 2026-12-07: A/B mix, see L006 §5) **Edvard: answer L006 §5 q1–q4** in `content/drafts/L006.md`: Jacob's family side (draft: morfar + morbror), keep the 5 side words, the lo/uno note in the lesson or "Läs mer", "Visito mio zio" vs "Vado a trovare mio zio". Then step 5.
- [ ] (2026-12-07) **App ideas from the L006 review:** a "skip speaking" button and a safe stop after chapter 1 (Amira); dictation must accept lei/Lei (Amira; L006-e06); a gist-listening task (Amira); an etymology box (Bengt). Pronunciation hints for new words now also cover z = ts/ds (*zio, zucchero*; Linnea).
- [ ] (2026-12-07) **For L007 (Verona, Jacob meets Axel):** *americano* as Jacob's nickname (story editor); the Arena (story editor); "vado a trovare" at the zio's (teacher, see L006 q4); more *una* input (SLA); owed words acqua, pane, forchetta, coltello, cane, chi, anni, come ti chiami?, sto bene.
- [ ] (2026-12-07) **Native check, L006:** every line; especially "Visito mio zio" (bookish per the teacher), "Un po' di latte… va bene. Grazie.", "Basta! Basta!" from a barista to a regular, "Un caffè per la signora, per favore.", "Lei è americano… e un po' italiano?", and the dessert's coffee names (caffellatte, latte macchiato).
- [x] (2026-12-07, done 2026-12-07) **Edvard: OK L006 as done** (step 6 applied). Then step 1 of L007. Facts for L007: Jacob's zio in Verona is his farbror (father's side); Jacob rides the autostrada north from Modena; Axel and the German hiker walk west from the Colli Berici the same morning.
- [ ] (2026-12-08) **Edvard: answer L007 §5 q1–q2** in `content/drafts/L007.md`: his wine line ("Sì" or "No, no!"), and the word aim 40–80 (raise, cut, or decide with the learner-test minutes). Then step 5.
- [x] (2026-12-08, done 2026-12-08: steps 3–6, commit 06af5f3) **L008 step 3** after L007 is done and Edvard answers D1′ (write L008 before or after his test of L003–L007). His sketch and Claude's notes: `content/drafts/L008.md` §1–2. First decision: the L007 cliffhanger has the engine dying, but the sketch pays for a tyre.
- [ ] (2026-12-08) **Native check, L007:** every line; especially "Basta così, grazie!", "Un po' più di pane", "La bottiglia… è tua.", "Il pane è tuo." (from the hiker), "Lei è americano?" from a cashier, "Un caffellatte… per chi?", and the dessert (Via Postumia).
- [ ] (2026-12-08) **App and content ideas from the L007 review:** a can-do line at the end of a lesson (Elias); pronunciation hints for gli (*bottiglia*) and double ll (*mille, caffellatte*) (teacher); "lär dig som en fras" next to chunks (Linnea). For L008: the nonna's wine as Axel's gift at the zio's (story editor); Hellas Verona banter (Elias); owed *io, vieni, nonna, nonno, anni, come ti chiami?, sto bene, cane, forchetta, coltello*.
- [ ] (2026-12-08) **Edvard: answer L008 §5 q3–q7** (content/drafts/L008.md; from the second review round, 6 agents, commit e204b1e): q3 the bill (3 panini for €5; recommended: back to one panino), q4 the engine runs at idle vs is dead, q5 the length (91 words; cuts listed with savings), q6 the dessert (Soldi vs coins; lyric unverified, sources do not support "hör av sig för pengar", copyright check with panel-legal-privacy), q7 plot holes (how Lucia knows his name; three men on one bike; "tysken"). Then L008 → done.
- [ ] (2026-12-08) **Place *mi piace / ti piace?*** (removed from L008 by Edvard: "krystat"; slot chunk place open in content/curriculum.yaml and docs/curriculum.md; the system comes in L032).
- [ ] (2026-12-08) **Place the numbers 0 and 9–20** (L008 teaches 1–8 only; L004 lists *nove* as a name).
- [ ] (2026-12-08) **Native check, L008:** every line; especially "Il motore… mamma mia!", "In tutto costano centootto euro", "Mi scusi, non ho più soldi.", "Julian, hai qualche euro?", "Va bene così, Giacomo!", "Non c'è tempo, andiamo!", the dessert.
- [ ] (2026-12-08) **Next lessons must reuse** *soldi, poi, in tutto, cinquanta* (each met once in the L008 story).
- [ ] (2026-12-08) **App: drill the numbers one by one.** w-numeri is one dictionary item (2–8), but the drill must test each number on its own and out of order; one FSRS card would hide a sei/sette mix-up (L008 review: Jonas, SLA researcher, devil's advocate). Later: a "listen and pick the price" exercise type (SLA researcher).
