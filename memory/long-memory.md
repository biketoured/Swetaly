# Long memory — how things are

Current facts and rules only, grouped by topic. When a fact changes, rewrite the line; don't keep history or dates (git has them). Lesson ids use the course numbering (core L, fillers E).

## Product
- Hippolangus (placeholder name): a free, story-based phone PWA teaching Italian to Swedish speakers, to A1. Edvard is the only user so far; he has never built an app before.
- **Promise and niche** (Edvard's Swedish wording is in proposals/direction-review-2026-12-10.md, "B1: Edvard's promise"). Swedish adults interested in Italian language and some culture. Only features that help learning; a bit addictive is fine if it serves learning. No flattery, no guilt, no repeated over-the-top celebration, but not grey either: mild colours plus one accent. Judge every feature against this.
- **USP:** content made for Swedes (Latin roots like fönster/finestra, false friends, grammar compared with Swedish). Duolingo also teaches Italian from Swedish (to B2, per an unofficial tracker), so the USP is the Swedish-made explanations and stories, not the language pair.
- **Models:** Frantastique (Gymglish; short funny story lessons, desserts) and Anki (efficiency). Saga Baldoria is "an excellent app to aspire to" (but costs, A2+, not for Swedes). Own design, never a copy.
- **Principles:** no hostage-taking (export, reviews and accessibility free; stories never locked); no "you'll forget X"; no points, mascots, leaderboards, guilt messages or backlog walls. Streaks, hearts and coins ("lire") are "later, gated": Edvard first makes an explicit choice about how loud the app may be. Accounts will come (offered after the first lesson, never a sign-up wall).
- **Not wanted (dropped):** word-by-word read-along, paid voices, AI re-check of answers, importing own texts, dialect notes, true/false exercises, two-way translation, anything from impara-italiano ("Don't use impara"), narration that turns Italian (E4), iPhone silent-mode handling, response-time penalties.
- **Language:** the app is niched to Swedes. Content is Swedish only; the YAML has empty `en:` fields. The UI has sv and en keys.
- **Course:** 100 slots = 71 core (L) + 29 fillers (E: E004, E007 … every 3rd to E061, then every 4th to E097). Claim "A1 grammar and core vocabulary covered" (≈13 h of lessons vs 60–90 classroom hours), not a certified level. The order follows CILS A1, the strictest exam (past tense + imperative); the reference exam is still Edvard's call.

## Lesson content rules
- **Workflow:** the lesson loop (`docs/lesson-workflow.md`, skill `/lesson-loop`): 1 Claude's idea → 2 Edvard's wishes → 3 draft + checker + 7 reviewers → 4 Edvard answers → 5 refined draft → 6 Edvard's feedback → done. Work file `content/drafts/L0NN.md`, lesson `content/lessons/L0NN.yaml`. Reviewers: teacher, story editor, SLA researcher, devil's advocate, Linnea + two rotating personas. Lessons are core first; fillers only when Edvard asks.
- **Step 1 gives Edvard three inputs:** a grammar suggestion, the owed-soon words (checker report), and new-word candidates from the frequency list. No arc outlines: "creativity decides which story comes next". Don't propose arc plans; ask which lessons he means.
- **Words per lesson:** at most 15 new drilled words (blocks above 15; the slot's aim of 10 is a warn). `new_words` are drilled; `known_words` are cognates (shown, never drilled); ≤ 3 side words. *e* and *un/una/uno/un'* count as known (checker-config `knownGrammarWords`; add only on Edvard's word). Words that look like English (motocicletta, visitare) are light for Swedes; he keeps them even above the side-word aim. Promoting a useful side word to a new word is the clean fix when the budget allows.
- **Owed words are never forced into a story** ("a smart user can see the algorithm"). Reuse window: 7 written lessons, 2 reuses; the owed-soon report lists words due within 4 lessons. Open: whether written E lessons count toward the window.
- **Narration** is Swedish up to L030, dialogue Italian; Italian narration from L031.
- **Speaking** in L001–L006 is light: listen-and-repeat with the text shown, no FSRS (`mode: repeat`, `fsrs: false`).
- **Imperatives** count as their verb at A1 (*guarda!* = *guardare*); a note under "Läs mer" for the curious.
- **Lei only:** the course teaches *Lei* as the polite form and never singular *voi*. Older characters may say *tu* to young travellers; the young one keeps *Lei* until offered *tu*.
- **Notes** must not read like AI. Pedagogical, relatable for a Swede, comparisons with other languages, a bit of humour, a practical tip at the end; longer is fine; a heavy point can be split into `parts`. L003's n-non-before-verb is the model. Never the same note twice in a row.
- **Marking:** every Italian word in Swedish explanation text is marked `*…*` by hand (meanings, notes, titles, grammar, feedback, hints, desserts). Not marked: the story itself, themes, chapter titles, prompts to translate, proper names, Latin, loanwords in a Swedish sense (espresso, grappan, Swedish "latte"). Story Swedish shows in dark grey. The checker blocks an unpaired `*`.
- **Titles** are `{sv: "...", en: ""}`, never a YAML list. Edvard writes lists when he adds titles: check after his edits.
- **CL line:** `cl:` (word-for-word Swedish) on every story line, shown with the "Ordagrant" switch. Claude writes it in the loop's last step; Edvard edits.
- **Desserts** keep to confirmed facts; interpretations are attributed ("X har berättat att…"); lyric quotes are checked word for word against a published lyric and need a copyright check before any public build. Read the primary source (e.g. Treccani) before writing dates.
- **Model Italian in stories:** no learner slips in story lines (a slip in a story teaches the slip). Edvard wants his own Italian corrected, accents included.
- **Exercises:** an answer must have been shown in the story first; patterns identical to the story's; check each wrong option as a sentence (a distractor may be correct Italian with another meaning); grade only what is wrong; an exercise must not contradict the story it follows. *e* for *è* is `accent-meaning` (Svårt), never a full error. Correct Italian that isn't the taught answer: accept only the most common variants, as "almost" with a note (`common_errors` result `hard`).
- **Memory rules:** test a rule on new verbs, not only whether it is true (the *-amo* note made learners write *parlamo*).
- **Story craft:** Italian settings over Swedish-feeling ones; check continuity with the previous lesson's last line; check geography and real-world mechanics (strikes, trains, calendars) against official sources; the hero makes his own choices; running gags grow, never repeat; a new character's register must match earlier lessons; read each scene for plain logic.
- **Edvard's style:** scenes that flow, family-friendly hints rather than explicit drinking, no "Italians only drink wine" caricature, richer Italian even past the cap. Avoid "now he understands" closing lines (L001, L005 already end that way).

## Story world (details in `content/world/*.yaml`)
- **Axel** (19, Swede, interrail, German-looking attire; L001–L011): stuck by a train strike, stays for a vineyard harvest near Lonigo (Chiara, Giulia, the nonna and nonno, the dog Bruno), walks west toward Verona with **Julian** (German hiker, from Livigno). Monza F1 (4–6 Sep) is two weeks ahead, so L003 is about 20 August. Open: which lesson ends his thread.
- **Jacob** (34, Italian-American, motorbike, little Italian; Italians call him Giacomo): family on his father's side; his zio lives in Verona. Meets Axel in Verona (L011). Open: where in the US, his relatives, the zio's name.
- **Students (Trento):** Alice (24, Swede from Linköping, exchange semester; later acquaintance → love → moving in), Luca (L001's Luca, Teresa's grandson; his farfar has 50 sheep above Trento; his big sister gets engaged in May), Marta (Napoli, sees the spark first), Felix (German). Teresa (86, Trento, always a big suitcase) stays home, never on Gotland. L014 ends with a letter; L015 is Marta and Luca's handwritten invitation to a 2 June dinner (the 1946 referendum, king joke); L017 is the group's trip to Gotland (g-are-pl).
- **Roger** (Swede moving to an Abruzzo village): start not decided. Arc tags after L017 in curriculum.yaml are the old plan, for reference only.
- **A web of people:** look for one link between arcs per lesson without forcing it (Luca links Axel's L001 and the students).
- **Dessert promises:** L006 promises tiramisù as a later dessert.

## Checker and tools
- `npm run check:content`: every Italian story word must be new here, taught earlier, a cognate, a name/number, or a side word; else block. Exit 0 ok, 1 block, 2 unreadable. Thresholds in `scripts/checker-config.mjs`. Elided words are split before multiword matching (*cos'è*). **Fix the checker, never bend the Italian to it.**
- `npm run pages` builds review pages in `build/pages/`; `npm run serve:pages` on 127.0.0.1:8766. Root `npm test` = content-tool tests (run after every dictionary change: tests use real data).
- Dependencies pinned exactly (js-yaml 4.3.2); Node ≥ 22, ES modules.
- Word lists: Kelly (CC BY-NC-SA) and De Mauro NVdB (all rights reserved) are internal references only, never committed. Derived lists in `.scratch/wordlists/`. Frequency sources: FrequencyWords it_50k and wordfreq (rank forms; group into dictionary words).

## App (React + Vite + TS PWA in `app/`; details in `docs/architecture.md`, `docs/app-build-plan.md`, `docs/grammar-dojo.md`, `docs/content-model.md`)
- **Event log in IndexedDB is the master record;** `replay()` rebuilds state, so any rule change can be replayed over the history. New event types or fields are safe for old logs. Backups are a `.txt` file of JSON (Chrome on Android won't share `.json`).
- **FSRS** via ts-fsrs 6.0.1, retention 0.90, two cards per word (recognise it→sv, produce sv→it). Every same-day answer is fed to FSRS with library defaults (igen-igen-lätt = high difficulty but a 4-day interval; Edvard finds that fine). All-Bra reviews fall on day 0, 2, 13, 59. Test intervals by reviewing on the due day (FSRS grows an overdue card more).
- **Levels:** känt = recognition stability ≥ 21 days or tagged "Kan redan"; bemästrat = production ≥ 21 days plus a checked correct production answer; production is never shown above recognition. Bands 3 / 10 / 21 days. Leech = 8 lapses.
- **Lessons:** all new words + 3–5 due old words picked at random + grammar reviews; old words by stage (recognition card until känt, then typed production). Passed at 60% right at the first try on checked exercises ("Vet inte", clue answers and "almost" don't count); undo may hide a mistake ("adults should know better"). Replays are practice only. E lessons open when the lesson before is passed. Lesson time is not measured on purpose ("time spent doesn't matter").
- **Three-card rule:** in all dojos and a lesson's word cards the next three cards are fixed; a card answered again comes 4th at the earliest, after the others if fewer remain, at once if it is the last (`lockedQueue`, `CONFIG.lockAhead`).
- **Dojos:** word dojo (recognition, Anki layout, five buttons incl. "Kan redan", optional backlog counter, undo back to the visit's first card, "Lägg till fler ord" while due-in-3-days < 15% of carded words); writing dojo (sv→it typed, ≤ 15 a day, from recognition stability 10 days); grammar dojo (pools of 4 answers = one FSRS review, 85% Bra / 70% Svårt; questions found by the build from `covers:`). The twelve core verbs (essere, avere, fare, dire, potere, volere, dovere, sapere, andare, stare, venire, dare) grow at half speed (`grammar.coreGrowth` 0.5).
- **Answers:** four feedback tiers (dark green exact; light green forgiven typo or mild accent; yellow double consonant or meaning-changing accent = Svårt; red wrong). "Vet inte" = no FSRS change, due in 1 day. "Jag hade rätt" overrides. Ledtråd shows grey first letters (never articles); a clued right answer is Svårt at best. The learner must notice phone autocorrect (no AI, no setting).
- **Tap:** story words open the tap bar (meaning, audio, grammar line, verb tree for the tapped tense with examples, the learner's note); phrases are one tap target; every `*…*` word anywhere is tappable (meaning if known, else audio). Exercise sentences are not tappable.
- **Settings:** text size, speech speed, Italian-word style (bold italic / green / blue), Ordagrant, backlog counter, backup/import, leech list. Design page `#/design` (unlinked) lets Edvard tune colours and sizes and copy the changes for Claude.
- **Speech recognition** (postponed): match the transcript strictly (exact after normalising, or an accepted variant); confidence is useless (0.97 on wrong transcripts); a mismatch shows "Jag hörde: …". Phone facts (OnePlus 12, Chrome): one Italian voice; double consonants heard 20/20; no word-boundary events (sentence-level read-along only).
- Cost rule: if the real app would cost over 200 kr or 5+ extra hours of Edvard's time, choose a simpler route that can move into an app later.

## Repo, git, deploy
- Private repo **biketoured/Swetaly** (code, memory, sources): never make it public. Edvard pushes; Claude's shell has no GitHub login. Commit only your own edits; other sessions work in parallel (see CLAUDE.md).
- **Test site:** public repo **biketoured/italianized**, built app only, orphan branch `site` in the `.web/` worktree, author `biketoured@users.noreply.github.com`. Build with `npm run web` in `app/` (never pushes). Edvard pushes: `git -C C:/Ego/Hippolangus/.web push https://github.com/biketoured/italianized.git site:main`. Site: https://biketoured.github.io/italianized/ (noindex). Scan content.json for personal data before each build; author-only fields (`check`, `source`) never reach it. The old `gh-pages` branch carries Edvard's private email: keep it local.
- Never put local paths with the Windows username in repo files.

## Legal and data (panel advice)
- Sync, if built, is backup only; Edvard then becomes data controller (privacy notice, DPA with the host, export/delete, breach report within 72 h, EU hosting). Content statistics only opt-in and aggregated (≥ ~10 learners per figure). Never send learner notes (NoteEvent.text) off the phone.
- Friends' backups are personal data: consent text (verbatim) "Jag skickar min backup frivilligt. Den innehåller mina svar och tider. Edvard använder den bara för att förbättra kursen, delar den inte och raderar den senast [datum]. Jag kan ångra mig när som helst." Keep in `.scratch/`, delete by the date.
- **Don't:** show learners accuracy %, graphs or counts of Vet inte/undo; use response times; tune FSRS or Focus/Chill on one learner's log; analytics SDKs or third-party/AI services on the logs.
- impara-italiano content is CC BY-SA; Lexicommons AGPL + CC BY-SA: ideas only. Tatoeba sentences CC BY with per-sentence credit. Free browser voices only; never redistribute Edge voices.
- Pricing anchors for later: HSK Nest €10/month, Babbel ≈ €96/year.

## Working with this repo (lessons for Claude)
- Bash has no npm on PATH: `export PATH="/c/Program Files/nodejs:$PATH"`, then `node "/c/Program Files/nodejs/node_modules/npm/bin/npm-cli.js" run -s check` in `app/`. Python is not installed; use Node. PowerShell 5.1 mangles quotes in `git commit -m`: use Bash or `-F file`.
- Scripted edits: small node scripts with exact single-match replacements (CRLF-safe). They are not idempotent: if one throws midway, rerun only the rest.
- Edvard edits work files and YAML while Claude works, and his editor can save an older copy over newer text. Before writing, check `git diff` and the save time; keep a copy of his edits in `.scratch/`; diff his file against the version he started from.
- Run the checker on Edvard's literal edits first, then fit them to the rules and list every deviation for him.
- Before acting on a decision, read his own answer (`Svar:` line, chat), not a summary of it. Check a reviewer's advice against decided rules before applying it.
- Before calling a word "not taught", search notes and grammar files too.
- Re-measure agents' numbers (e.g. WCAG contrast) before passing them on.
- A screen that decides something once on mount must not render before the event log is loaded.
- The work laptop has a company VPN; don't serve anything on a network from it.
- Background agents' `.output` files can be empty; read their hand-back messages.
